// File Upload Constants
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
        BATCH_DOWNLOAD: '/audio/batch-download'
    },
    ENTERPRISE: {
        LOGIN: '/enterprise/login',
        DASHBOARD: '/enterprise/dashboard',
        USERS: '/enterprise/users',
        AUDIO_ACCESS: '/enterprise/audio'
    },
    ADMIN: {
        ENTERPRISES: '/admin/enterprises',
        USERS: '/admin/users',
        CATEGORIES: '/admin/categories',
        ID_VERIFICATION: '/admin/id-verification'
    }
} as const;

// Storage Configuration
export const STORAGE_CONFIG = {
    AWS: {
        BUCKET_NAME: process.env.AWS_S3_BUCKET || 'audio-system-files',
        REGION: process.env.AWS_REGION || 'ap-south-1'
    },
    LOCAL: {
        UPLOAD_DIR: process.env.UPLOAD_DIR || './uploads',
        AUDIO_DIR: 'audio',
        ID_PROOF_DIR: 'id-proofs'
    }
} as const;

// Pricing Constants
export const PRICING = {
    DEFAULT_PRICE_PER_MINUTE: 2.0, // INR
    CURRENCY: 'INR',
    FREE_MINUTES_PER_USER: 10
} as const;

// Validation Constants
export const VALIDATION = {
    EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    PHONE_REGEX: /^[6-9]\d{9}$/,
    PASSWORD_MIN_LENGTH: 8,
    OTP_LENGTH: 6,
    OTP_EXPIRY_MINUTES: 10
} as const;