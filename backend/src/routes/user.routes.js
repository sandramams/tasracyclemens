/**
 * ROUTES user
 * Préfixe : /api/users
 */
const router = require('express').Router();
const authMiddleware = require('../middleware/auth.middleware');
const ApiResponse = require('../utils/apiResponse');

router.use(authMiddleware);

router.get('/', (req, res) => ApiResponse.success(res, 'user - Liste', []));
router.get('/:id', (req, res) => ApiResponse.success(res, 'user - Détail', {}));
router.post('/', (req, res) => ApiResponse.created(res, 'user créé', req.body));
router.put('/:id', (req, res) => ApiResponse.success(res, 'user mis à jour'));
router.delete('/:id', (req, res) => ApiResponse.success(res, 'user supprimé'));

module.exports = router;
