import api from './axios';

export const dailyLogAPI = {
    createOrUpdate: (data) => api.post('/daily-logs', data),
    getToday: () => api.get('/daily-logs/today'),
    getByDate: (date) => api.get(`/daily-logs/${date}`),
    getByMonth: (year, month) => api.get(`/daily-logs/month/${year}/${month}`),
    getStats: (days = 30) => api.get(`/daily-logs/stats?days=${days}`),
    delete: (id) => api.delete(`/daily-logs/${id}`)
};