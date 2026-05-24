const ApiResponse = require('../utils/apiResponse');
module.exports = (validatorFn) => (req, res, next) => {
    const result = validatorFn(req.body);
    if (!result.valid) return ApiResponse.validationError(res, 'Validation échouée', result.errors);
    next();
};
