const router = require('express').Router();
const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middleware/auth.middleware');
const { auth: authLimiter } = require('../middleware/rateLimiter.middleware');

// Routes publiques
router.post('/register', authLimiter, authController.register);
router.post('/login', authLimiter, authController.login);

// Routes protégées
router.get('/profile', authMiddleware, authController.getProfile);
router.put('/profile', authMiddleware, authController.updateProfile);
router.post('/logout', authMiddleware, authController.logout);

module.exports = router;
