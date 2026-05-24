/**
 * ROUTES DES PRÉDICTIONS
 * Préfixe : /api/predictions
 * Toutes protégées par JWT
 * 
 * - GET  /           : Prédiction actuelle
 * - POST /calculate  : Recalculer
 * - GET  /history    : Historique
 */

const router = require('express').Router();
const predictionController = require('../controllers/prediction.controller');
const authMiddleware = require('../middleware/auth.middleware');

router.use(authMiddleware);

router.get('/', predictionController.getCurrent);
router.post('/calculate', predictionController.calculate);
router.get('/history', predictionController.getHistory);

module.exports = router;