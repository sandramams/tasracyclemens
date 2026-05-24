/**
 * ROUTES analytics
 * Préfixe : /api/analyticss
 */
const router = require('express').Router();
const authMiddleware = require('../middleware/auth.middleware');
const ApiResponse = require('../utils/apiResponse');

router.use(authMiddleware);

router.get('/', (req, res) => ApiResponse.success(res, 'analytics - Liste', []));
router.get('/:id', (req, res) => ApiResponse.success(res, 'analytics - Détail', {}));
router.post('/', (req, res) => ApiResponse.created(res, 'analytics créé', req.body));
router.put('/:id', (req, res) => ApiResponse.success(res, 'analytics mis à jour'));
router.delete('/:id', (req, res) => ApiResponse.success(res, 'analytics supprimé'));

module.exports = router;
