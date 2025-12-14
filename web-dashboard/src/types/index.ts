// Enterprise Types
export interface EnterpriseUser {
    id: string;
    enterpriseId: string;
    email: string;
    role: 'admin' | 'manager' | 'user';
    permissions: string[];
    isActive: boolean;
    createdAt: Date;
}

// Authentication Types
export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
}

// API Endpoints
export const API_ENDPOINTS = {
    ENTERPRISE: {
        LOGIN: '/enterprise/login',
        DASHBOARD: '/enterprise/dashboard',
        AUDIO_ACCESS: '/enterprise/audio'
    },
    AUDIO: {
        CATEGORIES: '/audio/categories'
    }
} as const;