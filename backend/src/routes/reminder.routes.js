/**
 * ROUTES reminder
 * Préfixe : /api/reminders
 */
const router = require('express').Router();
const authMiddleware = require('../middleware/auth.middleware');
const ApiResponse = require('../utils/apiResponse');

router.use(authMiddleware);

router.get('/', (req, res) => ApiResponse.success(res, 'reminder - Liste', []));
router.get('/:id', (req, res) => ApiResponse.success(res, 'reminder - Détail', {}));
router.post('/', (req, res) => ApiResponse.created(res, 'reminder créé', req.body));
router.put('/:id', (req, res) => ApiResponse.success(res, 'reminder mis à jour'));
router.delete('/:id', (req, res) => ApiResponse.success(res, 'reminder supprimé'));

module.exports = router;
