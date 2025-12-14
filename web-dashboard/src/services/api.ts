import axios from 'axios';
import Cookies from 'js-cookie';
import { API_ENDPOINTS } from '../types';

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3001/api';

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
    (config) => {
        try {
            const tokens = Cookies.get('tokens');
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
    (error) => {
        if (error.response?.status === 401) {
            // Token expired, redirect to login
            Cookies.remove('user');
            Cookies.remove('tokens');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Enterprise API calls
export const enterpriseAPI = {
    login: (data: { email: string; password: string }) =>
        api.post('/test/enterprise-login', data),

    getDashboard: () => api.get(API_ENDPOINTS.ENTERPRISE.DASHBOARD),

    getAudioFiles: (params: {
        page?: number;
        limit?: number;
        category?: string;
        dateFrom?: string;
        dateTo?: string;
        format?: string;
    }) => api.get(API_ENDPOINTS.ENTERPRISE.AUDIO_ACCESS, { params }),

    batchDownload: (data: { fileIds?: string[]; category?: string }) =>
        api.post(API_ENDPOINTS.ENTERPRISE.AUDIO_ACCESS + '/batch-download', data),
};

// Audio API calls
export const audioAPI = {
    getCategories: () => api.get(API_ENDPOINTS.AUDIO.CATEGORIES),
};

export default api;