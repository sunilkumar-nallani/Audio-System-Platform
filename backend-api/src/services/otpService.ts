import twilio from 'twilio';
import { pool } from '../config/database';
import { logger } from '../utils/logger';

// Initialize Twilio only if credentials are provided
let client: any = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_ACCOUNT_SID.startsWith('AC')) {
    client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

// Generate 6-digit OTP
const generateOTP = (): string => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send OTP via SMS
export const sendOTP = async (phone: string): Promise<boolean> => {
    try {
        const otp = generateOTP();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        // Store OTP in database
        await pool.query(`
      INSERT INTO otp_verifications (phone, otp, expires_at)
      VALUES ($1, $2, $3)
    `, [phone, otp, expiresAt]);

        // Send SMS (only if Twilio is configured)
        if (client && process.env.NODE_ENV === 'production') {
            await client.messages.create({
                body: `Your Audio System verification code is: ${otp}. Valid for 10 minutes.`,
                from: process.env.TWILIO_PHONE_NUMBER,
                to: `+91${phone}`
            });
        } else {
            // In development, log OTP to console
            logger.info(`📱 OTP for ${phone}: ${otp}`);
        }

        return true;
    } catch (error) {
        logger.error('OTP send error:', error);
        return false;
    }
};

// Verify OTP
export const verifyOTP = async (phone: string, otp: string): Promise<boolean> => {
    try {
        const result = await pool.query(`
      SELECT id FROM otp_verifications 
      WHERE phone = $1 AND otp = $2 AND expires_at > NOW() AND is_used = FALSE
      ORDER BY created_at DESC
      LIMIT 1
    `, [phone, otp]);

        if (result.rows.length === 0) {
            return false;
        }

        // Mark OTP as used
        await pool.query(`
      UPDATE otp_verifications 
      SET is_used = TRUE 
      WHERE id = $1
    `, [result.rows[0].id]);

        return true;
    } catch (error) {
        logger.error('OTP verification error:', error);
        return false;
    }
};