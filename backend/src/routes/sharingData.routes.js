const router = require('express').Router();
const authMiddleware = require('../middleware/auth.middleware');
const sharingDataController = require('../controllers/sharingData.controller');

router.use(authMiddleware);

// Voir les données partagées
router.get('/:sharingId/cycles', sharingDataController.getSharedCycles);
router.get('/:sharingId/symptoms', sharingDataController.getSharedSymptoms);
router.get('/:sharingId/temperature', sharingDataController.getSharedTemperature);

// Messagerie
router.get('/:sharingId/messages', sharingDataController.getMessages);
router.post('/:sharingId/messages', sharingDataController.sendMessage);

module.exports = router;
