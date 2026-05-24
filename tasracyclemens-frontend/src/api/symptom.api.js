import api from './axios';

export const symptomAPI = {
    getAll: () => api.get('/symptoms'),
    getCategories: () => api.get('/symptoms/categories'),
    getCommon: () => api.get('/symptoms/common'),
    getByCategory: (category) => api.get(`/symptoms/category/${category}`)
};