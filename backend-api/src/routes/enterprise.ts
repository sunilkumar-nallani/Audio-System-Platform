import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { authenticateEnterprise, AuthRequest, requireRole } from '../middleware/auth';
import { pool } from '../config/database';
import { logger } from '../utils/logger';

const router = express.Router();

// Enterprise login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        // Find enterprise user
        const userResult = await pool.query(`
      SELECT eu.id, eu.email, eu.password_hash, eu.role, eu.enterprise_id, e.name as enterprise_name
      FROM enterprise_users eu
      JOIN enterprises e ON eu.enterprise_id = e.id
      WHERE eu.email = $1 AND eu.is_active = TRUE AND e.is_active = TRUE
    `, [email]);

        if (userResult.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        const user = userResult.rows[0];
        console.log('Found user:', { email: user.email, hasPasswordHash: !!user.password_hash });

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password_hash);
        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Generate tokens
        const accessToken = jwt.sign(
            { userId: user.id, role: user.role, enterpriseId: user.enterprise_id },
            process.env.JWT_SECRET!,
            { expiresIn: '8h' }
        );

        res.json({
            success: true,
            message: 'Login successful',
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    role: user.role,
                    enterpriseId: user.enterprise_id,
                    enterpriseName: user.enterprise_name
                },
                accessToken
            }
        });

    } catch (error) {
        logger.error('Enterprise login error:', error);
        res.status(500).json({
            success: false,
            message: 'Login failed'
        });
    }
});

// Get dashboard data
router.get('/dashboard', authenticateEnterprise, async (req: AuthRequest, res) => {
    try {
        // Get audio files count and total duration
        const statsResult = await pool.query(`
      SELECT 
        COUNT(*) as total_files,
        SUM(duration) as total_duration,
        SUM(file_size) as total_size
      FROM audio_files
    `);

        // Get recent uploads
        const recentResult = await pool.query(`
      SELECT af.id, af.original_name, af.duration, af.uploaded_at, u.email as uploader_email
      FROM audio_files af
      JOIN users u ON af.user_id = u.id
      ORDER BY af.uploaded_at DESC
      LIMIT 10
    `);

        res.json({
            success: true,
            data: {
                stats: statsResult.rows[0],
                recentUploads: recentResult.rows
            }
        });

    } catch (error) {
        logger.error('Dashboard data error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch dashboard data'
        });
    }
});

// Get audio files with filters
router.get('/audio', authenticateEnterprise, async (req: AuthRequest, res) => {
    try {
        const {
            page = 1,
            limit = 20,
            category,
            dateFrom,
            dateTo,
            format
        } = req.query;

        let query = `
      SELECT af.id, af.original_name, af.file_size, af.duration, af.format, af.uploaded_at,
             u.email as uploader_email
      FROM audio_files af
      JOIN users u ON af.user_id = u.id
      WHERE 1=1
    `;

        const params: any[] = [];
        let paramCount = 0;

        // Add filters
        if (category) {
            paramCount++;
            query += ` AND $${paramCount} = ANY(af.categories)`;
            params.push(category);
        }

        if (dateFrom) {
            paramCount++;
            query += ` AND af.uploaded_at >= $${paramCount}`;
            params.push(dateFrom);
        }

        if (dateTo) {
            paramCount++;
            query += ` AND af.uploaded_at <= $${paramCount}`;
            params.push(dateTo);
        }

        if (format) {
            paramCount++;
            query += ` AND af.format = $${paramCount}`;
            params.push(format);
        }

        query += ` ORDER BY af.uploaded_at DESC`;

        // Add pagination
        const offset = (Number(page) - 1) * Number(limit);
        paramCount++;
        query += ` LIMIT $${paramCount}`;
        params.push(limit);

        paramCount++;
        query += ` OFFSET $${paramCount}`;
        params.push(offset);

        const result = await pool.query(query, params);

        res.json({
            success: true,
            data: {
                files: result.rows,
                page: Number(page),
                limit: Number(limit)
            }
        });

    } catch (error) {
        logger.error('Get audio files error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch audio files'
        });
    }
});

// Batch download audio files
router.post('/batch-download', authenticateEnterprise, async (req: AuthRequest, res) => {
    try {
        const { fileIds, category } = req.body;

        let query = 'SELECT id, filename, upload_path FROM audio_files WHERE ';
        const params: any[] = [];

        if (fileIds && fileIds.length > 0) {
            query += 'id = ANY($1)';
            params.push(fileIds);
        } else if (category) {
            query += '$1 = ANY(categories)';
            params.push(category);
        } else {
            return res.status(400).json({
                success: false,
                message: 'Either fileIds or category is required'
            });
        }

        const result = await pool.query(query, params);

        // In production, this would create a zip file or provide download links
        res.json({
            success: true,
            message: 'Batch download prepared',
            data: {
                files: result.rows,
                downloadUrl: '/api/enterprise/download-batch/' // Would be actual download endpoint
            }
        });

    } catch (error) {
        logger.error('Batch download error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to prepare batch download'
        });
    }
});

export default router;