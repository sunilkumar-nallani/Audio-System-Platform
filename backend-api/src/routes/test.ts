import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import path from 'path';

const router = express.Router();

// Simple enterprise login for demo
router.post('/enterprise-login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Read enterprise users directly
        const usersFile = path.join(__dirname, '../../data/enterprise_users.json');
        const enterprisesFile = path.join(__dirname, '../../data/enterprises.json');

        const users = JSON.parse(fs.readFileSync(usersFile, 'utf8'));
        const enterprises = JSON.parse(fs.readFileSync(enterprisesFile, 'utf8'));

        // Find user
        const user = users.find((u: any) => u.email === email && u.is_active);
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Find enterprise
        const enterprise = enterprises.find((e: any) => e.id === user.enterprise_id && e.is_active);
        if (!enterprise) {
            return res.status(401).json({
                success: false,
                message: 'Enterprise not active'
            });
        }

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password_hash);
        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Generate token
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
                    enterpriseName: enterprise.name
                },
                accessToken
            }
        });

    } catch (error) {
        console.error('Test login error:', error);
        res.status(500).json({
            success: false,
            message: 'Login failed'
        });
    }
});

// Simple OTP verification for demo
router.post('/verify-otp', async (req, res) => {
    try {
        const { phone, otp } = req.body;

        // For demo, accept any 6-digit OTP
        if (otp && otp.length === 6 && /^\d+$/.test(otp)) {
            // Read users file
            const usersFile = path.join(__dirname, '../../data/users.json');
            let users = [];

            try {
                users = JSON.parse(fs.readFileSync(usersFile, 'utf8'));
            } catch {
                users = [];
            }

            // Find or create user
            let user = users.find((u: any) => u.phone === phone);
            if (!user) {
                user = {
                    id: Math.random().toString(36).substr(2, 9),
                    email: `user${phone}@demo.com`,
                    phone: phone,
                    google_id: 'demo-google-id',
                    is_verified: true,
                    id_proof_status: 'pending',
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                };
                users.push(user);
            } else {
                user.is_verified = true;
                user.updated_at = new Date().toISOString();
            }

            // Save users
            fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));

            // Generate tokens
            const accessToken = jwt.sign(
                { userId: user.id },
                process.env.JWT_SECRET!,
                { expiresIn: '1h' }
            );

            const refreshToken = jwt.sign(
                { userId: user.id },
                process.env.JWT_REFRESH_SECRET!,
                { expiresIn: '7d' }
            );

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
                    tokens: {
                        accessToken,
                        refreshToken,
                        expiresIn: 3600
                    }
                }
            });
        } else {
            res.status(400).json({
                success: false,
                message: 'Invalid OTP format. Please enter 6 digits.'
            });
        }

    } catch (error) {
        console.error('Test OTP error:', error);
        res.status(500).json({
            success: false,
            message: 'OTP verification failed'
        });
    }
});

// Simple user registration for demo
router.post('/user-register', async (req, res) => {
    try {
        const { email, phone, googleToken } = req.body;

        // Basic validation
        if (!email || !phone) {
            return res.status(400).json({
                success: false,
                message: 'Email and phone are required'
            });
        }

        // Read users file
        const usersFile = path.join(__dirname, '../../data/users.json');
        let users = [];

        try {
            users = JSON.parse(fs.readFileSync(usersFile, 'utf8'));
        } catch {
            users = [];
        }

        // Check if user already exists
        const existingUser = users.find((u: any) => u.email === email || u.phone === phone);
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User already exists with this email or phone'
            });
        }

        // Create new user
        const newUser = {
            id: Math.random().toString(36).substr(2, 9),
            email: email,
            phone: phone,
            google_id: googleToken === 'demo-token' ? 'demo-google-id' : null,
            is_verified: false,
            id_proof_status: 'pending',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };

        users.push(newUser);
        fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));

        res.status(201).json({
            success: true,
            message: 'User registered successfully. Please verify your phone number.',
            data: {
                userId: newUser.id,
                email: newUser.email,
                phone: newUser.phone,
                isVerified: newUser.is_verified
            }
        });

    } catch (error) {
        console.error('User registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Registration failed'
        });
    }
});

// Simple user login for demo
router.post('/user-login', async (req, res) => {
    try {
        const { googleToken, email } = req.body;

        if (!googleToken || !email) {
            return res.status(400).json({
                success: false,
                message: 'Google token and email are required'
            });
        }

        // For demo, accept demo-token
        if (googleToken !== 'demo-token') {
            return res.status(400).json({
                success: false,
                message: 'Invalid Google token (use "demo-token" for demo)'
            });
        }

        // Read users file
        const usersFile = path.join(__dirname, '../../data/users.json');
        let users = [];

        try {
            users = JSON.parse(fs.readFileSync(usersFile, 'utf8'));
        } catch {
            return res.status(404).json({
                success: false,
                message: 'User not found. Please register first.'
            });
        }

        // Find user
        const user = users.find((u: any) => u.email === email);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found. Please register first.'
            });
        }

        if (!user.is_verified) {
            return res.status(400).json({
                success: false,
                message: 'Account not verified. Please complete verification.'
            });
        }

        // Generate tokens
        const accessToken = jwt.sign(
            { userId: user.id },
            process.env.JWT_SECRET!,
            { expiresIn: '1h' }
        );

        const refreshToken = jwt.sign(
            { userId: user.id },
            process.env.JWT_REFRESH_SECRET!,
            { expiresIn: '7d' }
        );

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
                tokens: {
                    accessToken,
                    refreshToken,
                    expiresIn: 3600
                }
            }
        });

    } catch (error) {
        console.error('User login error:', error);
        res.status(500).json({
            success: false,
            message: 'Login failed'
        });
    }
});

export default router;