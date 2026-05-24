const router = require('express').Router();
const authMiddleware = require('../middleware/auth.middleware');
const NotificationService = require('../services/notification.service');
const ApiResponse = require('../utils/apiResponse');

router.use(authMiddleware);

// Récupérer les notifications
router.get('/', async (req, res, next) => {
    try {
        const notifications = await NotificationService.getUserNotifications(req.userId);
        return ApiResponse.success(res, 'Notifications', notifications);
    } catch (error) {
        next(error);
    }
});

// Compter les non lues
router.get('/unread-count', async (req, res, next) => {
    try {
        const count = await NotificationService.countUnread(req.userId);
        return ApiResponse.success(res, 'Non lues', { count });
    } catch (error) {
        next(error);
    }
});

// Marquer comme lue
router.put('/:id/read', async (req, res, next) => {
    try {
        await NotificationService.markAsRead(req.params.id, req.userId);
        return ApiResponse.success(res, 'Marquée lue');
    } catch (error) {
        next(error);
    }
});

// Marquer toutes comme lues
router.put('/read-all', async (req, res, next) => {
    try {
        await NotificationService.markAllAsRead(req.userId);
        return ApiResponse.success(res, 'Toutes lues');
    } catch (error) {
        next(error);
    }
});

module.exports = router;
