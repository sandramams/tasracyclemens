/**
 * CONTROLLER DES PRÉDICTIONS
 * 
 * Gère :
 * - GET  /api/predictions           : Prédiction actuelle
 * - POST /api/predictions/calculate : Recalculer les prédictions
 * - GET  /api/predictions/history   : Historique des prédictions
 */

const { PredictionModel, CycleModel } = require('../models');
const ApiResponse = require('../utils/apiResponse');
const dateHelper = require('../utils/dateHelper');

const predictionController = {
    /**
     * Récupérer la prédiction actuelle
     */
    getCurrent: async (req, res, next) => {
        try {
            const prediction = await PredictionModel.getCurrent(req.userId);
            
            if (!prediction) {
                // Tenter de calculer
                const newPrediction = await PredictionModel.calculateAndSave(req.userId);
                if (!newPrediction) {
                    return ApiResponse.notFound(res, 'Pas assez de données. Ajoutez au moins un cycle complété.');
                }
                return ApiResponse.success(res, 'Prédiction calculée', formatPrediction(newPrediction));
            }

            return ApiResponse.success(res, 'Prédiction actuelle', formatPrediction(prediction));
        } catch (error) {
            next(error);
        }
    },

    /**
     * Forcer le recalcul des prédictions
     */
    calculate: async (req, res, next) => {
        try {
            const prediction = await PredictionModel.calculateAndSave(req.userId);
            
            if (!prediction) {
                return ApiResponse.notFound(res, 'Pas assez de données. Ajoutez au moins 3 cycles complétés pour des prédictions fiables.');
            }

            return ApiResponse.success(res, 'Prédictions recalculées 🔮', formatPrediction(prediction));
        } catch (error) {
            next(error);
        }
    },

    /**
     * Récupérer l'historique des prédictions
     */
    getHistory: async (req, res, next) => {
        try {
            const pool = require('../config/database');
            const [predictions] = await pool.execute(
                'SELECT * FROM predictions WHERE user_id = ? ORDER BY calculated_at DESC LIMIT 10',
                [req.userId]
            );

            return ApiResponse.success(res, 'Historique des prédictions', predictions);
        } catch (error) {
            next(error);
        }
    }
};

/**
 * Formater une prédiction avec des informations lisibles
 */
function formatPrediction(prediction) {
    const today = dateHelper.today();
    
    return {
        ...prediction,
        days_until_period: prediction.predicted_period_start ? 
            dateHelper.daysBetween(today, prediction.predicted_period_start) : null,
        days_until_ovulation: prediction.predicted_ovulation_date ? 
            dateHelper.daysBetween(today, prediction.predicted_ovulation_date) : null,
        is_fertile_today: prediction.fertile_window_start && prediction.fertile_window_end ?
            (today >= prediction.fertile_window_start && today <= prediction.fertile_window_end) : false,
        confidence_label: getConfidenceLabel(prediction.confidence_score)
    };
}

function getConfidenceLabel(score) {
    if (score >= 0.8) return 'Élevée';
    if (score >= 0.5) return 'Moyenne';
    return 'Faible';
}

module.exports = predictionController;