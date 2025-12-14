// User Types
export interface User {
    id: string;
    email: string;
    phone: string;
    googleId?: string;
    isVerified: boolean;
    idProofStatus: 'pending' | 'approved' | 'rejected';
    idProofUrl?: string;
    createdAt: Date;
    updatedAt: Date;
}

// Enterprise Types
export interface Enterprise {
    id: string;
    name: string;
    contactEmail: string;
    contactPhone: string;
    isActive: boolean;
    subscriptionTier: 'basic' | 'premium' | 'enterprise';
    createdAt: Date;
    updatedAt: Date;
}

export interface EnterpriseUser {
    id: string;
    enterpriseId: string;
    email: string;
    role: 'admin' | 'manager' | 'user';
    permissions: string[];
    isActive: boolean;
    createdAt: Date;
}

// Audio Types
export interface AudioFile {
    id: string;
    userId: string;
    filename: string;
    originalName: string;
    fileSize: number;
    duration: number; // in seconds
    bitrate: number;
    format: string;
    uploadPath: string;
    categories: string[];
    isProcessed: boolean;
    uploadedAt: Date;
}

// Constants
export const AUDIO_UPLOAD_LIMITS = {
    MAX_DURATION_HOURS: 10,
    MAX_DURATION_SECONDS: 10 * 60 * 60, // 10 hours
    MAX_BITRATE: 256,
    MAX_FILE_SIZE_MB: 115, // Approximate for 10 hours at 256kbps
    SUPPORTED_FORMATS: ['mp3', 'wav', 'm4a', 'aac', 'flac']
} as const;

export const VALIDATION = {
    EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    PHONE_REGEX: /^[6-9]\d{9}$/,
    PASSWORD_MIN_LENGTH: 8,
    OTP_LENGTH: 6,
    OTP_EXPIRY_MINUTES: 10
} as const;