const { HealthMetricModel } = require('../models');
const ApiResponse = require('../utils/apiResponse');

module.exports = {
    getMetrics: async (req, res, next) => {
        try { return ApiResponse.success(res, 'Métriques', await HealthMetricModel.findByUser(req.userId)); }
        catch (e) { next(e); }
    },
    addMetric: async (req, res, next) => {
        try {
            const date = req.body.date || new Date().toISOString().split('T')[0];
            await HealthMetricModel.createOrUpdate(req.userId, date, req.body);
            return ApiResponse.success(res, 'Métrique enregistrée');
        } catch (e) { next(e); }
    }
};