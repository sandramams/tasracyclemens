/**
 * ROUTES goal
 * Préfixe : /api/goals
 */
const router = require('express').Router();
const authMiddleware = require('../middleware/auth.middleware');
const ApiResponse = require('../utils/apiResponse');

router.use(authMiddleware);

router.get('/', (req, res) => ApiResponse.success(res, 'goal - Liste', []));
router.get('/:id', (req, res) => ApiResponse.success(res, 'goal - Détail', {}));
router.post('/', (req, res) => ApiResponse.created(res, 'goal créé', req.body));
router.put('/:id', (req, res) => ApiResponse.success(res, 'goal mis à jour'));
router.delete('/:id', (req, res) => ApiResponse.success(res, 'goal supprimé'));

module.exports = router;
