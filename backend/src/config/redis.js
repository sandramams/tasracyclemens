const Redis = require('ioredis');
require('dotenv').config();

let redisClient = null;
let isConnected = false;

const init = async () => {
    try {
        redisClient = new Redis({
            host: process.env.REDIS_HOST || 'localhost',
            port: parseInt(process.env.REDIS_PORT) || 6379,
            password: process.env.REDIS_PASSWORD || undefined,
            retryStrategy: (times) => {
                if (times > 3) {
                    console.warn('⚠️  Redis : abandon après 3 tentatives');
                    return null;
                }
                return Math.min(times * 200, 2000);
            },
            maxRetriesPerRequest: 3,
            lazyConnect: true
        });

        redisClient.on('connect', () => {
            isConnected = true;
            console.log('✅ Redis connecté');
        });

        redisClient.on('error', (error) => {
            isConnected = false;
            console.warn('⚠️  Redis erreur:', error.message);
        });

        await redisClient.connect();
        return true;
    } catch (error) {
        console.warn('⚠️  Redis non disponible:', error.message);
        isConnected = false;
        return false;
    }
};

const get = async (key) => {
    if (!isConnected || !redisClient) return null;
    try {
        const value = await redisClient.get(key);
        return value ? JSON.parse(value) : null;
    } catch (e) {
        return null;
    }
};

const set = async (key, value, ttl = 3600) => {
    if (!isConnected || !redisClient) return false;
    try {
        await redisClient.setex(key, ttl, JSON.stringify(value));
        return true;
    } catch (e) {
        return false;
    }
};

const del = async (key) => {
    if (!isConnected || !redisClient) return false;
    try {
        await redisClient.del(key);
        return true;
    } catch (e) {
        return false;
    }
};

const available = () => isConnected;

module.exports = { init, get, set, del, available };
