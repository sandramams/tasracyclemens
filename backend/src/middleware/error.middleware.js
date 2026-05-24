const ApiResponse = require('../utils/apiResponse');
module.exports = (err, req, res, next) => {
    console.error('❌', err.message);
    if (err.code === 'ER_DUP_ENTRY') return ApiResponse.conflict(res, 'Déjà existant');
    return ApiResponse.serverError(res);
};