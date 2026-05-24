// Rate limiter DÉSACTIVÉ pour le développement
const generalLimiter = (req, res, next) => next();
const authLimiter = (req, res, next) => next();

module.exports = { general: generalLimiter, auth: authLimiter };
