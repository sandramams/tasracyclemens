const { UserAchievementModel } = require('../models');
const AchievementService = require('../services/achievement.service');
const ApiResponse = require('../utils/apiResponse');

module.exports = {
    getAll: async (req, res, next) => {
        try { return ApiResponse.success(res, 'Badges', await UserAchievementModel.findByUser(req.userId)); }
        catch (e) { next(e); }
    },
    check: async (req, res, next) => {
        try {
            const unlocked = await AchievementService.checkAndUnlock(req.userId);
            return ApiResponse.success(res, 'Vérification terminée', unlocked);
        } catch (e) { next(e); }
    },
    getCount: async (req, res, next) => {
        try { return ApiResponse.success(res, 'Total', { count: await UserAchievementModel.countByUser(req.userId) }); }
        catch (e) { next(e); }
    }
};