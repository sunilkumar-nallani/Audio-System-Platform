import { VALIDATION } from '../types';

export const validateEmail = (email: string): boolean => {
    return VALIDATION.EMAIL_REGEX.test(email);
};

export const validatePhone = (phone: string): boolean => {
    return VALIDATION.PHONE_REGEX.test(phone);
};

export const validatePassword = (password: string): boolean => {
    return password.length >= VALIDATION.PASSWORD_MIN_LENGTH;
};

export const validateOTP = (otp: string): boolean => {
    return otp.length === VALIDATION.OTP_LENGTH && /^\d+$/.test(otp);
};

export const validateAudioFile = (file: any): { isValid: boolean; error?: string } => {
    const { AUDIO_UPLOAD_LIMITS } = require('../types');

    if (!file) {
        return { isValid: false, error: 'No file provided' };
    }

    // Check file size
    if (file.size > AUDIO_UPLOAD_LIMITS.MAX_FILE_SIZE_MB * 1024 * 1024) {
        return {
            isValid: false,
            error: `File size exceeds ${AUDIO_UPLOAD_LIMITS.MAX_FILE_SIZE_MB}MB limit`
        };
    }

    // Check file format
    const fileExtension = file.originalname.split('.').pop()?.toLowerCase();
    if (!fileExtension || !AUDIO_UPLOAD_LIMITS.SUPPORTED_FORMATS.includes(fileExtension)) {
        return {
            isValid: false,
            error: `Unsupported format. Supported: ${AUDIO_UPLOAD_LIMITS.SUPPORTED_FORMATS.join(', ')}`
        };
    }

    return { isValid: true };
};