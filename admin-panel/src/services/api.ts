import axios from 'axios';

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3001/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const adminAPI = {
    createEnterprise: (data: {
        enterpriseName: string;
        contactEmail: string;
        contactPhone: string;
        adminEmail: string;
        adminPassword: string;
        subscriptionTier: string;
    }) => api.post('/admin/enterprises', data),

    getEnterprises: () => api.get('/admin/enterprises'),

    createCategory: (data: {
        name: string;
        description?: string;
        parentId?: string;
    }) => api.post('/admin/categories', data),

    getIdVerificationQueue: () => api.get('/admin/id-verification'),

    updateIdVerification: (userId: string, data: { status: string; reason?: string }) =>
        api.patch(`/admin/id-verification/${userId}`, data),
};

export default api;