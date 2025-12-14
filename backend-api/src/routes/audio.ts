import express from 'express';
import multer from 'multer';
import { authenticateUser, AuthRequest } from '../middleware/auth';
import { pool } from '../config/database';
import { validateAudioFile } from '../utils/validation';
import { logger } from '../utils/logger';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, process.env.UPLOAD_DIR || './uploads');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, `audio-${uniqueSuffix}-${file.originalname}`);
    }
});

const upload = multer({
    storage,
    limits: {
        fileSize: 115 * 1024 * 1024 // 115MB
    }
});

// Upload audio file
router.post('/upload', authenticateUser, upload.single('audio'), async (req: AuthRequest, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No audio file provided'
            });
        }

        // Validate audio file
        const validation = validateAudioFile(req.file);
        if (!validation.isValid) {
            return res.status(400).json({
                success: false,
                message: validation.error
            });
        }

        // Extract audio metadata (simplified - would use ffprobe in production)
        const duration = parseInt(req.body.duration) || 0;
        const bitrate = parseInt(req.body.bitrate) || 256;

        // Save to database
        const audioResult = await pool.query(`
      INSERT INTO audio_files (
        user_id, filename, original_name, file_size, duration, bitrate, format, upload_path
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id, filename, original_name, file_size, duration, uploaded_at
    `, [
            req.user!.id,
            req.file.filename,
            req.file.originalname,
            req.file.size,
            duration,
            bitrate,
            req.file.originalname.split('.').pop()?.toLowerCase(),
            req.file.path
        ]);

        res.json({
            success: true,
            message: 'Audio file uploaded successfully',
            data: audioResult.rows[0]
        });

    } catch (error) {
        logger.error('Audio upload error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to upload audio file'
        });
    }
});

// Get audio categories
router.get('/categories', async (req, res) => {
    try {
        const categoriesResult = await pool.query(`
      SELECT id, name, description, parent_id, level
      FROM audio_categories 
      WHERE is_active = TRUE
      ORDER BY level, name
    `);

        res.json({
            success: true,
            data: categoriesResult.rows
        });

    } catch (error) {
        logger.error('Get categories error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch categories'
        });
    }
});

// Calculate pricing for audio duration
router.post('/calculate-price', authenticateUser, async (req: AuthRequest, res) => {
    try {
        const { durationMinutes } = req.body;

        if (!durationMinutes || durationMinutes <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Valid duration in minutes is required'
            });
        }

        const pricePerMinute = 2.0; // INR
        const totalPrice = durationMinutes * pricePerMinute;

        res.json({
            success: true,
            data: {
                durationMinutes,
                pricePerMinute,
                totalPrice,
                currency: 'INR'
            }
        });

    } catch (error) {
        logger.error('Price calculation error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to calculate price'
        });
    }
});

export default router;