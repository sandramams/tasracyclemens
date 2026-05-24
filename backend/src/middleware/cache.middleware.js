const redis = require('../config/redis');
module.exports = (ttl = 300) => async (req, res, next) => {
    if (!redis.available()) return next();
    const key = `cache:${req.originalUrl}`;
    const cached = await redis.get(key);
    if (cached) return res.json(cached);
    const originalJson = res.json.bind(res);
    res.json = (body) => { redis.set(key, body, ttl); return originalJson(body); };
    next();
};
