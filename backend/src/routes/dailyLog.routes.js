const router = require('express').Router();
const dailyLogController = require('../controllers/dailyLog.controller');
const authMiddleware = require('../middleware/auth.middleware');

// Toutes les routes nécessitent une authentification
router.use(authMiddleware);

// Routes
router.post('/', dailyLogController.createOrUpdate);
router.get('/today', dailyLogController.getToday);
router.get('/stats', dailyLogController.getStats);
router.get('/month/:year/:month', dailyLogController.getByMonth);
router.get('/:date', dailyLogController.getByDate);

module.exports = router;
