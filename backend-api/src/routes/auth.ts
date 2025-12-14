import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { pool } from '../config/database';
import { sendOTP, verifyOTP } from '../services/otpService';
import { logger } from '../utils/logger';
import { validateEmail, validatePhone } from '../utils/validation';

const router = express.Router();
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Generate JWT tokens
const generateTokens = (userId: string) => {
    const accessToken = jwt.sign(
        { userId },
        process.env.JWT_SECRET!,
        { expiresIn: '1h' }
    );

    const refreshToken = jwt.sign(
        { userId },
        process.env.JWT_REFRESH_SECRET!,
        { expiresIn: '7d' }
    );

    return { accessToken, refreshToken, expiresIn: 3600 };
};

// Register with Google OAuth
router.post('/register', async (req, res) => {
    try {
        const { email, phone, googleToken, idProofFile } = req.body;

        // Validate input
        if (!validateEmail(email)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email format'
            });
        }

        if (!validatePhone(phone)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid phone number format'
            });
        }

        // Verify Google token (demo mode - skip actual verification)
        let googleId = null;
        if (googleToken) {
            if (googleToken === 'demo-token') {
                // Demo mode - accept demo token
                googleId = 'demo-google-id';
            } else {
                try {
                    const ticket = await googleClient.verifyIdToken({
                        idToken: googleToken,
                        audience: process.env.GOOGLE_CLIENT_ID
                    });
                    const payload = ticket.getPayload();

                    if (payload?.email !== email) {
                        return res.status(400).json({
                            success: false,
                            message: 'Google email does not match provided email'
                        });
                    }

                    googleId = payload?.sub;
                } catch (error) {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid Google token'
                    });
                }
            }
        }

        // Check if user already exists
        const existingUser = await pool.query(
            'SELECT id FROM users WHERE email = $1 OR phone = $2',
            [email, phone]
        );

        if (existingUser.rows.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'User already exists with this email or phone'
            });
        }

        // Create user
        const userResult = await pool.query(`
      INSERT INTO users (email, phone, google_id, is_verified)
      VALUES ($1, $2, $3, $4)
      RETURNING id, email, phone, is_verified
    `, [email, phone, googleId, false]);

        const user = userResult.rows[0];

        // Send OTP for phone verification
        await sendOTP(phone);

        res.status(201).json({
            success: true,
            message: 'User registered successfully. Please verify your phone number.',
            data: {
                userId: user.id,
                email: user.email,
                phone: user.phone,
                isVerified: user.is_verified
            }
        });

    } catch (error) {
        logger.error('Registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Registration failed'
        });
    }
});

// Verify OTP and complete registration
router.post('/verify-otp', async (req, res) => {
    try {
        const { phone, otp } = req.body;

        if (!phone || !otp) {
            return res.status(400).json({
                success: false,
                message: 'Phone and OTP are required'
            });
        }

        // Verify OTP
        const isValidOTP = await verifyOTP(phone, otp);

        if (!isValidOTP) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired OTP'
            });
        }

        // Update user verification status
        const userResult = await pool.query(`
      UPDATE users 
      SET is_verified = TRUE, updated_at = CURRENT_TIMESTAMP
      WHERE phone = $1
      RETURNING id, email, phone, is_verified
    `, [phone]);

        if (userResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const user = userResult.rows[0];
        const tokens = generateTokens(user.id);

        res.json({
            success: true,
            message: 'Phone verified successfully',
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    phone: user.phone,
                    isVerified: user.is_verified
                },
                tokens
            }
        });

    } catch (error) {
        logger.error('OTP verification error:', error);
        res.status(500).json({
            success: false,
            message: 'OTP verification failed'
        });
    }
});

// Login with Google OAuth
router.post('/login', async (req, res) => {
    try {
        const { googleToken, email } = req.body;

        if (!googleToken || !email) {
            return res.status(400).json({
                success: false,
                message: 'Google token and email are required'
            });
        }

        // Verify Google token
        const ticket = await googleClient.verifyIdToken({
            idToken: googleToken,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        const payload = ticket.getPayload();

        if (!payload || payload.email !== email) {
            return res.status(400).json({
                success: false,
                message: 'Invalid Google token'
            });
        }

        // Find user
        const userResult = await pool.query(
            'SELECT id, email, phone, is_verified FROM users WHERE email = $1',
            [email]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found. Please register first.'
            });
        }

        const user = userResult.rows[0];

        if (!user.is_verified) {
            return res.status(400).json({
                success: false,
                message: 'Account not verified. Please complete verification.'
            });
        }

        const tokens = generateTokens(user.id);

        res.json({
            success: true,
            message: 'Login successful',
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    phone: user.phone,
                    isVerified: user.is_verified
                },
                tokens
            }
        });

    } catch (error) {
        logger.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Login failed'
        });
    }
});

// Refresh token
router.post('/refresh', async (req, res) => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(400).json({
                success: false,
                message: 'Refresh token required'
            });
        }

        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as any;
        const tokens = generateTokens(decoded.userId);

        res.json({
            success: true,
            data: { tokens }
        });

    } catch (error) {
        logger.error('Token refresh error:', error);
        res.status(401).json({
            success: false,
            message: 'Invalid refresh token'
        });
    }
});

export default router;