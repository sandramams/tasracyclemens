const { verifyAccess } = require('../utils/tokenHelper');
const ApiResponse = require('../utils/apiResponse');
const UserModel = require('../models/UserModel');

module.exports = async (req, res, next) => {
    try {
        const h = req.headers.authorization;
        if (!h?.startsWith('Bearer ')) return ApiResponse.unauthorized(res);
        const user = await UserModel.findById(verifyAccess(h.split(' ')[1]).userId);
        if (!user) return ApiResponse.unauthorized(res);
        req.user = user; req.userId = user.id;
        next();
    } catch (e) { return ApiResponse.unauthorized(res, 'Token invalide'); }
};