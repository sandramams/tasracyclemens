const ApiResponse = require('../utils/apiResponse');
module.exports = (...roles) => (req, res, next) => {
    if (!req.user) return ApiResponse.unauthorized(res);
    if (!roles.includes(req.user.role || 'user')) return ApiResponse.forbidden(res, 'Accès réservé');
    next();
};
