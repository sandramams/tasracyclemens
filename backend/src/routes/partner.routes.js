const router = require('express').Router();
const authMiddleware = require('../middleware/auth.middleware');
const partnerController = require('../controllers/partner.controller');

router.use(authMiddleware);

// Envoyer une invitation
router.post('/invite', partnerController.invite);

// Mes invitations envoyées
router.get('/', partnerController.getMySharings);

// 🔥 Invitations REÇUES (en attente)
router.get('/pending', partnerController.getPendingInvitations);

// Partages actifs (acceptés)
router.get('/shared-with-me', partnerController.getSharedWithMe);

// Accepter une invitation
router.put('/:token/accept', partnerController.accept);

// Révoquer un accès
router.put('/:id/revoke', partnerController.revoke);

module.exports = router;
