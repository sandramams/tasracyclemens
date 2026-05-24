/**
 * ROUTES DES ARTICLES ÉDUCATIFS
 * Préfixe : /api/articles
 * Lecture publique, actions protégées
 */
const router = require('express').Router();
const authMiddleware = require('../middleware/auth.middleware');
const ApiResponse = require('../utils/apiResponse');

// Routes publiques
router.get('/', (req, res) => ApiResponse.success(res, 'Articles', []));
router.get('/featured', (req, res) => ApiResponse.success(res, 'À la une', []));
router.get('/category/:category', (req, res) => ApiResponse.success(res, 'Par catégorie', []));
router.get('/search', (req, res) => ApiResponse.success(res, 'Recherche', []));
router.get('/:slug', (req, res) => ApiResponse.success(res, 'Article', {}));

// Routes protégées
router.use(authMiddleware);
router.post('/:id/view', (req, res) => ApiResponse.success(res, 'Vue enregistrée'));
router.post('/:id/save', (req, res) => ApiResponse.success(res, 'Article sauvegardé'));
router.get('/saved/list', (req, res) => ApiResponse.success(res, 'Articles sauvegardés', []));
router.delete('/:id/unsave', (req, res) => ApiResponse.success(res, 'Retiré des favoris'));

module.exports = router;