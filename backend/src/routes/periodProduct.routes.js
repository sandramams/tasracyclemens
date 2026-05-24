/**
 * ROUTES periodProduct
 * Préfixe : /api/periodProducts
 */
const router = require('express').Router();
const authMiddleware = require('../middleware/auth.middleware');
const ApiResponse = require('../utils/apiResponse');

router.use(authMiddleware);

router.get('/', (req, res) => ApiResponse.success(res, 'periodProduct - Liste', []));
router.get('/:id', (req, res) => ApiResponse.success(res, 'periodProduct - Détail', {}));
router.post('/', (req, res) => ApiResponse.created(res, 'periodProduct créé', req.body));
router.put('/:id', (req, res) => ApiResponse.success(res, 'periodProduct mis à jour'));
router.delete('/:id', (req, res) => ApiResponse.success(res, 'periodProduct supprimé'));

module.exports = router;
