import express from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../config/database';
import { logger } from '../utils/logger';

const router = express.Router();

// Create enterprise and admin user
router.post('/enterprises', async (req, res) => {
    try {
        const {
            enterpriseName,
            contactEmail,
            contactPhone,
            adminEmail,
            adminPassword,
            subscriptionTier = 'basic'
        } = req.body;

        if (!enterpriseName || !contactEmail || !contactPhone || !adminEmail || !adminPassword) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        // Hash admin password
        const passwordHash = await bcrypt.hash(adminPassword, 12);

        // Create enterprise (simplified for demo)
        try {
            // Create enterprise
            const enterpriseResult = await pool.query(`
        INSERT INTO enterprises (name, contact_email, contact_phone, subscription_tier)
        VALUES ($1, $2, $3, $4)
        RETURNING id, name
      `, [enterpriseName, contactEmail, contactPhone, subscriptionTier]);

            const enterprise = enterpriseResult.rows[0];

            // Create admin user
            const adminResult = await pool.query(`
        INSERT INTO enterprise_users (enterprise_id, email, password_hash, role)
        VALUES ($1, $2, $3, 'admin')
        RETURNING id, email, role
      `, [enterprise.id, adminEmail, passwordHash]);

            res.status(201).json({
                success: true,
                message: 'Enterprise and admin user created successfully',
                data: {
                    enterprise: enterprise,
                    admin: adminResult.rows[0]
                }
            });

        } catch (error) {
            throw error;
        }

    } catch (error) {
        logger.error('Create enterprise error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create enterprise'
        });
    }
});

// Get all enterprises
router.get('/enterprises', async (req, res) => {
    try {
        const result = await pool.query(`
      SELECT id, name, contact_email, contact_phone, subscription_tier, is_active, created_at
      FROM enterprises
      ORDER BY created_at DESC
    `);

        res.json({
            success: true,
            data: result.rows
        });

    } catch (error) {
        logger.error('Get enterprises error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch enterprises'
        });
    }
});

// Create audio category
router.post('/categories', async (req, res) => {
    try {
        const { name, description, parentId } = req.body;

        if (!name) {
            return res.status(400).json({
                success: false,
                message: 'Category name is required'
            });
        }

        // Determine level based on parent
        let level = 0;
        if (parentId) {
            const parentResult = await pool.query(
                'SELECT level FROM audio_categories WHERE id = $1',
                [parentId]
            );

            if (parentResult.rows.length > 0) {
                level = parentResult.rows[0].level + 1;
            }
        }

        const result = await pool.query(`
      INSERT INTO audio_categories (name, description, parent_id, level)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, description, parent_id, level
    `, [name, description, parentId, level]);

        res.status(201).json({
            success: true,
            message: 'Category created successfully',
            data: result.rows[0]
        });

    } catch (error) {
        logger.error('Create category error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create category'
        });
    }
});

// Get ID verification queue
router.get('/id-verification', async (req, res) => {
    try {
        const result = await pool.query(`
      SELECT id, email, phone, id_proof_url, id_proof_status, created_at
      FROM users
      WHERE id_proof_status = 'pending'
      ORDER BY created_at ASC
    `);

        res.json({
            success: true,
            data: result.rows
        });

    } catch (error) {
        logger.error('Get ID verification queue error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch ID verification queue'
        });
    }
});

// Update ID verification status
router.patch('/id-verification/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const { status, reason } = req.body;

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Status must be approved or rejected'
            });
        }

        await pool.query(`
      UPDATE users 
      SET id_proof_status = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
    `, [status, userId]);

        res.json({
            success: true,
            message: `ID verification ${status} successfully`
        });

    } catch (error) {
        logger.error('Update ID verification error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update ID verification status'
        });
    }
});

export default router;