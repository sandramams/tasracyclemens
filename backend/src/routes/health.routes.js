/**
 * ROUTES health
 * Préfixe : /api/healths
 */
const router = require('express').Router();
const authMiddleware = require('../middleware/auth.middleware');
const ApiResponse = require('../utils/apiResponse');

router.use(authMiddleware);

router.get('/', (req, res) => ApiResponse.success(res, 'health - Liste', []));
router.get('/:id', (req, res) => ApiResponse.success(res, 'health - Détail', {}));
router.post('/', (req, res) => ApiResponse.created(res, 'health créé', req.body));
router.put('/:id', (req, res) => ApiResponse.success(res, 'health mis à jour'));
router.delete('/:id', (req, res) => ApiResponse.success(res, 'health supprimé'));

module.exports = router;
