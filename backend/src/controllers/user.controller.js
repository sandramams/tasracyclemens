const { UserModel } = require('../models');
const ApiResponse = require('../utils/apiResponse');

module.exports = {
    getAll: async (req, res, next) => {
        try {
            const users = await UserModel.findAll();
            return ApiResponse.success(res, 'Utilisateurs', users);
        } catch (e) { next(e); }
    },
    getById: async (req, res, next) => {
        try {
            const user = await UserModel.findById(req.params.id);
            if (!user) return ApiResponse.notFound(res);
            const { password_hash: _, ...safe } = user;
            return ApiResponse.success(res, 'Utilisateur', safe);
        } catch (e) { next(e); }
    },
    update: async (req, res, next) => {
        try {
            const user = await UserModel.update(req.params.id, req.body);
            const { password_hash: _, ...safe } = user;
            return ApiResponse.success(res, 'Mis à jour', safe);
        } catch (e) { next(e); }
    },
    delete: async (req, res, next) => {
        try {
            await UserModel.softDelete(req.params.id);
            return ApiResponse.success(res, 'Supprimé');
        } catch (e) { next(e); }
    }
};