/**
 * ROUTES export
 * Préfixe : /api/exports
 */
const router = require('express').Router();
const authMiddleware = require('../middleware/auth.middleware');
const ApiResponse = require('../utils/apiResponse');

router.use(authMiddleware);

router.get('/', (req, res) => ApiResponse.success(res, 'export - Liste', []));
router.get('/:id', (req, res) => ApiResponse.success(res, 'export - Détail', {}));
router.post('/', (req, res) => ApiResponse.created(res, 'export créé', req.body));
router.put('/:id', (req, res) => ApiResponse.success(res, 'export mis à jour'));
router.delete('/:id', (req, res) => ApiResponse.success(res, 'export supprimé'));

module.exports = router;
