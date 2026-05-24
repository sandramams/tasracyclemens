const { ReminderModel } = require('../models');
const ApiResponse = require('../utils/apiResponse');

module.exports = {
    getAll: async (req, res, next) => {
        try { return ApiResponse.success(res, 'Rappels', await ReminderModel.findByUser(req.userId)); }
        catch (e) { next(e); }
    },
    create: async (req, res, next) => {
        try { return ApiResponse.created(res, 'Rappel créé', await ReminderModel.create(req.userId, req.body)); }
        catch (e) { next(e); }
    },
    update: async (req, res, next) => {
        try { return ApiResponse.success(res, 'Mis à jour', await ReminderModel.update(req.params.id, req.userId, req.body)); }
        catch (e) { next(e); }
    },
    delete: async (req, res, next) => {
        try { await ReminderModel.delete(req.params.id, req.userId); return ApiResponse.success(res, 'Supprimé'); }
        catch (e) { next(e); }
    }
};