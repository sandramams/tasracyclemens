const { UserGoalModel } = require('../models');
const ApiResponse = require('../utils/apiResponse');

module.exports = {
    getAll: async (req, res, next) => {
        try { return ApiResponse.success(res, 'Objectifs', await UserGoalModel.findByUser(req.userId)); }
        catch (e) { next(e); }
    },
    create: async (req, res, next) => {
        try { return ApiResponse.created(res, 'Objectif créé', await UserGoalModel.create(req.userId, req.body)); }
        catch (e) { next(e); }
    },
    update: async (req, res, next) => {
        try { await UserGoalModel.update(req.params.id, req.body); return ApiResponse.success(res, 'Mis à jour'); }
        catch (e) { next(e); }
    }
};