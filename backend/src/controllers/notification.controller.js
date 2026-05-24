const { NotificationModel } = require('../models');
const ApiResponse = require('../utils/apiResponse');

module.exports = {
    getAll: async (req, res, next) => {
        try { return ApiResponse.success(res, 'Notifications', await NotificationModel.findByUser(req.userId)); }
        catch (e) { next(e); }
    },
    getUnread: async (req, res, next) => {
        try { return ApiResponse.success(res, 'Non lues', await NotificationModel.findUnread(req.userId)); }
        catch (e) { next(e); }
    },
    markAsRead: async (req, res, next) => {
        try { await NotificationModel.markAsRead(req.params.id, req.userId); return ApiResponse.success(res, 'Marquée lue'); }
        catch (e) { next(e); }
    },
    markAllAsRead: async (req, res, next) => {
        try { await NotificationModel.markAllAsRead(req.userId); return ApiResponse.success(res, 'Toutes lues'); }
        catch (e) { next(e); }
    }
};