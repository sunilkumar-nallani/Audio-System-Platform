import express from 'express';
import { authenticateUser, AuthRequest } from '../middleware/auth';
import { pool } from '../config/database';
import { logger } from '../utils/logger';

const router = express.Router();

// Get user profile
router.get('/profile', authenticateUser, async (req: AuthRequest, res) => {
    try {
        const userResult = await pool.query(`
      SELECT id, email, phone, is_verified, id_proof_status, created_at
      FROM users 
      WHERE id = $1
    `, [req.user!.id]);

        if (userResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            data: userResult.rows[0]
        });

    } catch (error) {
        logger.error('Get profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch profile'
        });
    }
});

// Get user's uploaded audio files
router.get('/uploads', authenticateUser, async (req: AuthRequest, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const offset = (Number(page) - 1) * Number(limit);

        const audioResult = await pool.query(`
      SELECT id, filename, original_name, file_size, duration, format, uploaded_at
      FROM audio_files 
      WHERE user_id = $1
      ORDER BY uploaded_at DESC
      LIMIT $2 OFFSET $3
    `, [req.user!.id, limit, offset]);

        const countResult = await pool.query(
            'SELECT COUNT(*) FROM audio_files WHERE user_id = $1',
            [req.user!.id]
        );

        res.json({
            success: true,
            data: {
                files: audioResult.rows,
                total: parseInt(countResult.rows[0].count),
                page: Number(page),
                limit: Number(limit)
            }
        });

    } catch (error) {
        logger.error('Get uploads error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch uploads'
        });
    }
});

// Upload ID proof
router.post('/id-proof', authenticateUser, async (req: AuthRequest, res) => {
    try {
        // This would typically handle file upload via multer
        // For now, just updating the status
        const { idProofUrl } = req.body;

        await pool.query(`
      UPDATE users 
      SET id_proof_url = $1, id_proof_status = 'pending', updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
    `, [idProofUrl, req.user!.id]);

        res.json({
            success: true,
            message: 'ID proof uploaded successfully. Verification pending.'
        });

    } catch (error) {
        logger.error('ID proof upload error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to upload ID proof'
        });
    }
});

export default router;