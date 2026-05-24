/**
 * ROUTES DES CYCLES
 * Préfixe : /api/cycles
 * Toutes protégées par JWT
 * 
 * - POST   /                    : Créer un cycle
 * - GET    /                    : Liste des cycles
 * - GET    /current             : Cycle en cours
 * - GET    /history             : Historique complet
 * - GET    /predictions         : Prédictions
 * - GET    /stats               : Statistiques
 * - PUT    /:id                 : Modifier un cycle
 * - DELETE /:id                 : Supprimer un cycle
 */

const router = require('express').Router();
const cycleController = require('../controllers/cycle.controller');
const authMiddleware = require('../middleware/auth.middleware');

// Toutes les routes cycles nécessitent une authentification
router.use(authMiddleware);

/**
 * POST /api/cycles
 * Body: { start_date, end_date?, notes? }
 * Crée un nouveau cycle menstruel
 */
router.post('/', cycleController.create);

/**
 * GET /api/cycles
 * Query: ?page=1&limit=12
 * Retourne la liste paginée des cycles
 */
router.get('/', cycleController.getAll);

/**
 * GET /api/cycles/current
 * Retourne le cycle en cours (status = IN_PROGRESS)
 */
router.get('/current', cycleController.getCurrent);

/**
 * GET /api/cycles/history
 * Retourne l'historique pour graphiques
 */
router.get('/history', cycleController.getHistory);

/**
 * GET /api/cycles/predictions
 * Retourne les prédictions (prochaines règles, ovulation, fenêtre fertile)
 */
router.get('/predictions', cycleController.getPredictions);

/**
 * GET /api/cycles/stats
 * Retourne les statistiques (moyenne durée, régularité, etc.)
 */
router.get('/stats', cycleController.getStats);

/**
 * PUT /api/cycles/:id
 * Body: { start_date?, end_date?, notes?, status? }
 * Modifie un cycle existant
 */
router.put('/:id', cycleController.update);

/**
 * DELETE /api/cycles/:id
 * Supprime un cycle
 */
router.delete('/:id', cycleController.delete);

module.exports = router;