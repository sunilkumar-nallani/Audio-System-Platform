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

// Category Types
export interface AudioCategory {
    id: string;
    name: string;
    description?: string;
    parentId?: string;
    level: number;
    isActive: boolean;
    createdAt: Date;
}

// Pricing Types
export interface PricingTier {
    id: string;
    name: string;
    pricePerMinute: number;
    currency: 'INR' | 'USD';
    isActive: boolean;
}

// Payment Types
export interface PaymentRecord {
    id: string;
    userId: string;
    amount: number;
    currency: string;
    audioMinutes: number;
    status: 'pending' | 'completed' | 'failed';
    paymentGateway?: string;
    transactionId?: string;
    createdAt: Date;
}

// API Response Types
export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
}

// File Upload Types
export interface UploadProgress {
    loaded: number;
    total: number;
    percentage: number;
}

// Authentication Types
export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
}

export interface LoginCredentials {
    email: string;
    password?: string;
    googleToken?: string;
    phoneOtp?: string;
}