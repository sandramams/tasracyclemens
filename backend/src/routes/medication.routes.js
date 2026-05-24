/**
 * ROUTES medication
 * Préfixe : /api/medications
 */
const router = require('express').Router();
const authMiddleware = require('../middleware/auth.middleware');
const ApiResponse = require('../utils/apiResponse');

router.use(authMiddleware);

router.get('/', (req, res) => ApiResponse.success(res, 'medication - Liste', []));
router.get('/:id', (req, res) => ApiResponse.success(res, 'medication - Détail', {}));
router.post('/', (req, res) => ApiResponse.created(res, 'medication créé', req.body));
router.put('/:id', (req, res) => ApiResponse.success(res, 'medication mis à jour'));
router.delete('/:id', (req, res) => ApiResponse.success(res, 'medication supprimé'));

module.exports = router;
