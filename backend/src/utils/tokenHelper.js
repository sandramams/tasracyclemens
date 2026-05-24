const jwt = require('jsonwebtoken');
module.exports = {
    genAccess: (p) => jwt.sign(p, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }),
    genRefresh: (p) => jwt.sign(p, process.env.JWT_REFRESH_SECRET, { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' }),
    verifyAccess: (t) => jwt.verify(t, process.env.JWT_SECRET),
    verifyRefresh: (t) => jwt.verify(t, process.env.JWT_REFRESH_SECRET)
};