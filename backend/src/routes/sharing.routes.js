/**
 * ROUTES sharing
 * Préfixe : /api/sharings
 */
const router = require('express').Router();
const authMiddleware = require('../middleware/auth.middleware');
const ApiResponse = require('../utils/apiResponse');

router.use(authMiddleware);

router.get('/', (req, res) => ApiResponse.success(res, 'sharing - Liste', []));
router.get('/:id', (req, res) => ApiResponse.success(res, 'sharing - Détail', {}));
router.post('/', (req, res) => ApiResponse.created(res, 'sharing créé', req.body));
router.put('/:id', (req, res) => ApiResponse.success(res, 'sharing mis à jour'));
router.delete('/:id', (req, res) => ApiResponse.success(res, 'sharing supprimé'));

module.exports = router;
