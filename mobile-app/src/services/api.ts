import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS } from '../types';

const API_BASE_URL = __DEV__
    ? 'http://localhost:3001/api'
    : 'https://your-production-api.com/api';

// Create axios instance
const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
    async (config) => {
        try {
            const tokens = await AsyncStorage.getItem('tokens');
            if (tokens) {
                const { accessToken } = JSON.parse(tokens);
                config.headers.Authorization = `Bearer ${accessToken}`;
            }
        } catch (error) {
            console.error('Failed to get auth token:', error);
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response?.status === 401) {
            // Token expired, redirect to login
            await AsyncStorage.removeItem('user');
            await AsyncStorage.removeItem('tokens');
            // Navigation would be handled in the component
        }
        return Promise.reject(error);
    }
);

// Auth API calls
export const authAPI = {
    register: (data: { email: string; phone: string; googleToken?: string }) =>
        api.post('/test/user-register', data),

    verifyOTP: (data: { phone: string; otp: string }) =>
        api.post('/test/verify-otp', data),

    login: (data: { googleToken: string; email: string }) =>
        api.post('/test/user-login', data),

    refreshToken: (refreshToken: string) =>
        api.post(API_ENDPOINTS.AUTH.REFRESH, { refreshToken }),
};

// User API calls
export const userAPI = {
    getProfile: () => api.get(API_ENDPOINTS.USER.PROFILE),

    getUploads: (page = 1, limit = 10) =>
        api.get(`${API_ENDPOINTS.USER.GET_UPLOADS}?page=${page}&limit=${limit}`),

    uploadIdProof: (data: { idProofUrl: string }) =>
        api.post(API_ENDPOINTS.USER.UPLOAD_ID_PROOF, data),
};

// Audio API calls
export const audioAPI = {
    upload: (formData: FormData) =>
        api.post(API_ENDPOINTS.AUDIO.UPLOAD, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
            timeout: 300000, // 5 minutes for large files
        }),

    calculatePrice: (durationMinutes: number) =>
        api.post(API_ENDPOINTS.AUDIO.CALCULATE_PRICE, { durationMinutes }),

    getCategories: () => api.get(API_ENDPOINTS.AUDIO.CATEGORIES),
};

export default api;