import api from './axios';

export const cycleAPI = {
    create: (data) => api.post('/cycles', data),
    getAll: (page = 1) => api.get(`/cycles?page=${page}&limit=12`),
    getCurrent: () => api.get('/cycles/current'),
    getHistory: () => api.get('/cycles/history'),
    getPredictions: () => api.get('/cycles/predictions'),
    getStats: () => api.get('/cycles/stats'),
    update: (id, data) => api.put(`/cycles/${id}`, data),
    delete: (id) => api.delete(`/cycles/${id}`)
};