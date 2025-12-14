import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { pool } from '../config/database';
import { logger } from '../utils/logger';

export interface AuthRequest extends Request {
    user?: {
        id: string;
        email: string;
        role?: string;
        enterpriseId?: string;
    };
}

export const authenticateUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Access token required'
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;

        // Verify user exists and is active
        const userResult = await pool.query(
            'SELECT id, email, is_verified FROM users WHERE id = $1',
            [decoded.userId]
        );

        if (userResult.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid token - user not found'
            });
        }

        const user = userResult.rows[0];

        if (!user.is_verified) {
            return res.status(401).json({
                success: false,
                message: 'Account not verified'
            });
        }

        req.user = {
            id: user.id,
            email: user.email
        };

        next();
    } catch (error) {
        logger.error('Authentication error:', error);

        if (error instanceof jwt.JsonWebTokenError) {
            return res.status(401).json({
                success: false,
                message: 'Invalid token'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Authentication failed'
        });
    }
};

export const authenticateEnterprise = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Access token required'
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;

        // Verify enterprise user exists and is active
        const userResult = await pool.query(`
      SELECT eu.id, eu.email, eu.role, eu.enterprise_id, eu.permissions, e.is_active as enterprise_active
      FROM enterprise_users eu
      JOIN enterprises e ON eu.enterprise_id = e.id
      WHERE eu.id = $1 AND eu.is_active = TRUE
    `, [decoded.userId]);

        if (userResult.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid token - enterprise user not found'
            });
        }

        const user = userResult.rows[0];

        if (!user.enterprise_active) {
            return res.status(401).json({
                success: false,
                message: 'Enterprise account is inactive'
            });
        }

        req.user = {
            id: user.id,
            email: user.email,
            role: user.role,
            enterpriseId: user.enterprise_id
        };

        next();
    } catch (error) {
        logger.error('Enterprise authentication error:', error);

        if (error instanceof jwt.JsonWebTokenError) {
            return res.status(401).json({
                success: false,
                message: 'Invalid token'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Authentication failed'
        });
    }
};

export const requireRole = (roles: string[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        if (!req.user?.role || !roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Insufficient permissions'
            });
        }
        next();
    };
};