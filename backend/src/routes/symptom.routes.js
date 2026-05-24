/**
 * ROUTES DES SYMPTÔMES
 * Préfixe : /api/symptoms
 * Routes publiques (lecture seule)
 * 
 * - GET /              : Tous les symptômes
 * - GET /categories    : Toutes les catégories
 * - GET /common        : Symptômes courants
 * - GET /category/:cat : Symptômes par catégorie
 * - GET /:id           : Détail d'un symptôme
 */

const router = require('express').Router();
const symptomController = require('../controllers/symptom.controller');

/**
 * GET /api/symptoms
 * Retourne tous les symptômes actifs, groupés par catégorie
 */
router.get('/', symptomController.getAll);

/**
 * GET /api/symptoms/categories
 * Retourne la liste des catégories disponibles
 */
router.get('/categories', (req, res, next) => {
    // Version simplifiée - retourne les catégories
    const ApiResponse = require('../utils/apiResponse');
    const categories = [
        { id: 'PHYSICAL', name: 'Symptômes Physiques', icon: '🤒' },
        { id: 'EMOTIONAL', name: 'Symptômes Émotionnels', icon: '😊' },
        { id: 'VAGINAL_DISCHARGE', name: 'Pertes Vaginales', icon: '💧' },
        { id: 'DIGESTIVE', name: 'Problèmes Digestifs', icon: '🫄' },
        { id: 'SKIN', name: 'Peau et Cheveux', icon: '💆' },
        { id: 'ENERGY', name: 'Énergie et Sommeil', icon: '⚡' },
        { id: 'OTHER', name: 'Autres', icon: '📋' }
    ];
    return ApiResponse.success(res, 'Catégories', categories);
});

/**
 * GET /api/symptoms/common
 * Retourne les symptômes les plus courants
 */
router.get('/common', symptomController.getCommon);

/**
 * GET /api/symptoms/category/:category
 * Exemple: /api/symptoms/category/PHYSICAL
 * Retourne les symptômes d'une catégorie
 */
router.get('/category/:category', symptomController.getByCategory);

/**
 * GET /api/symptoms/:id
 * Retourne le détail d'un symptôme
 */
router.get('/:id', symptomController.getById);

module.exports = router;