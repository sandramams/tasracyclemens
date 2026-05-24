/**
 * ROUTES achievement
 * Préfixe : /api/achievements
 */
const router = require('express').Router();
const authMiddleware = require('../middleware/auth.middleware');
const ApiResponse = require('../utils/apiResponse');

router.use(authMiddleware);

router.get('/', (req, res) => ApiResponse.success(res, 'achievement - Liste', []));
router.get('/:id', (req, res) => ApiResponse.success(res, 'achievement - Détail', {}));
router.post('/', (req, res) => ApiResponse.created(res, 'achievement créé', req.body));
router.put('/:id', (req, res) => ApiResponse.success(res, 'achievement mis à jour'));
router.delete('/:id', (req, res) => ApiResponse.success(res, 'achievement supprimé'));

module.exports = router;
