/**
 * ROUTES pregnancy
 * Préfixe : /api/pregnancys
 */
const router = require('express').Router();
const authMiddleware = require('../middleware/auth.middleware');
const ApiResponse = require('../utils/apiResponse');

router.use(authMiddleware);

router.get('/', (req, res) => ApiResponse.success(res, 'pregnancy - Liste', []));
router.get('/:id', (req, res) => ApiResponse.success(res, 'pregnancy - Détail', {}));
router.post('/', (req, res) => ApiResponse.created(res, 'pregnancy créé', req.body));
router.put('/:id', (req, res) => ApiResponse.success(res, 'pregnancy mis à jour'));
router.delete('/:id', (req, res) => ApiResponse.success(res, 'pregnancy supprimé'));

module.exports = router;
