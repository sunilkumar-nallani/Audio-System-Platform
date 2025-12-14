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

// Authentication Types
export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
}

// API Response Types
export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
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

// File Upload Types
export interface UploadProgress {
    loaded: number;
    total: number;
    percentage: number;
}

// Constants
export const AUDIO_UPLOAD_LIMITS = {
    MAX_DURATION_HOURS: 10,
    MAX_DURATION_SECONDS: 10 * 60 * 60, // 10 hours
    MAX_BITRATE: 256,
    MAX_FILE_SIZE_MB: 115, // Approximate for 10 hours at 256kbps
    SUPPORTED_FORMATS: ['mp3', 'wav', 'm4a', 'aac', 'flac']
} as const;

// API Endpoints
export const API_ENDPOINTS = {
    AUTH: {
        LOGIN: '/auth/login',
        REGISTER: '/auth/register',
        REFRESH: '/auth/refresh',
        LOGOUT: '/auth/logout',
        VERIFY_OTP: '/auth/verify-otp',
        GOOGLE_AUTH: '/auth/google'
    },
    USER: {
        PROFILE: '/user/profile',
        UPLOAD_ID_PROOF: '/user/id-proof',
        GET_UPLOADS: '/user/uploads'
    },
    AUDIO: {
        UPLOAD: '/audio/upload',
        DOWNLOAD: '/audio/download',
        LIST: '/audio/list',
        CATEGORIES: '/audio/categories',
        BATCH_DOWNLOAD: '/audio/batch-download',
        CALCULATE_PRICE: '/audio/calculate-price'
    }
} as const;