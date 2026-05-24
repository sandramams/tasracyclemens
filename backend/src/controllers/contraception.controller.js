const { ContraceptionMethodModel, UserContraceptionModel } = require('../models');
const ApiResponse = require('../utils/apiResponse');

module.exports = {
    getAllMethods: async (req, res, next) => {
        try { return ApiResponse.success(res, 'Méthodes', await ContraceptionMethodModel.findAll()); }
        catch (e) { next(e); }
    },
    getMyMethod: async (req, res, next) => {
        try { return ApiResponse.success(res, 'Ma méthode', await UserContraceptionModel.findActive(req.userId)); }
        catch (e) { next(e); }
    },
    setMethod: async (req, res, next) => {
        try {
            await UserContraceptionModel.deactivate(req.userId);
            const method = await UserContraceptionModel.create(req.userId, req.body.method_id, req.body.start_date, req.body.reminder_time);
            return ApiResponse.created(res, 'Méthode enregistrée', method);
        } catch (e) { next(e); }
    },
    stopMethod: async (req, res, next) => {
        try {
            await UserContraceptionModel.deactivate(req.userId);
            return ApiResponse.success(res, 'Méthode arrêtée');
        } catch (e) { next(e); }
    }
};