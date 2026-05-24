import api from './axios';

export const predictionAPI = {
    getCurrent: () => api.get('/predictions'),
    calculate: () => api.post('/predictions/calculate'),
    getHistory: () => api.get('/predictions/history')
};