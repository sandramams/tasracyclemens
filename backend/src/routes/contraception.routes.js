/**
 * ROUTES contraception
 * Préfixe : /api/contraceptions
 */
const router = require('express').Router();
const authMiddleware = require('../middleware/auth.middleware');
const ApiResponse = require('../utils/apiResponse');

router.use(authMiddleware);

router.get('/', (req, res) => ApiResponse.success(res, 'contraception - Liste', []));
router.get('/:id', (req, res) => ApiResponse.success(res, 'contraception - Détail', {}));
router.post('/', (req, res) => ApiResponse.created(res, 'contraception créé', req.body));
router.put('/:id', (req, res) => ApiResponse.success(res, 'contraception mis à jour'));
router.delete('/:id', (req, res) => ApiResponse.success(res, 'contraception supprimé'));

module.exports = router;
