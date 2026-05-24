const { CycleModel, PredictionModel } = require('../models');
const ApiResponse = require('../utils/apiResponse');
const DateHelper = require('../utils/dateHelper');

const cycleController = {
    
    create: async (req, res, next) => {
        try {
            const { start_date, end_date, notes } = req.body;

            if (!start_date) {
                return ApiResponse.badRequest(res, 'La date de début est requise');
            }

            if (!DateHelper.isValid(start_date)) {
                return ApiResponse.badRequest(res, 'Format de date invalide');
            }

            if (end_date && !DateHelper.isValid(end_date)) {
                return ApiResponse.badRequest(res, 'Format de date de fin invalide');
            }

            const cycle = await CycleModel.create(req.userId, {
                start_date,
                end_date: end_date || null,
                notes: notes || null
            });

            // Calculer automatiquement les prédictions
            await PredictionModel.calculateAndSave(req.userId);

            console.log(`🔄 Cycle créé pour user ${req.userId}: ${start_date}`);
            return ApiResponse.created(res, 'Cycle créé avec succès 🌸', cycle);
            
        } catch (error) {
            next(error);
        }
    },

    getAll: async (req, res, next) => {
        try {
            const cycles = await CycleModel.findByUserId(req.userId);
            return ApiResponse.success(res, 'Cycles récupérés', cycles);
        } catch (error) {
            next(error);
        }
    },

    getCurrent: async (req, res, next) => {
        try {
            const cycle = await CycleModel.findCurrent(req.userId);
            return ApiResponse.success(res, 'Cycle actuel', cycle);
        } catch (error) {
            next(error);
        }
    },

    getHistory: async (req, res, next) => {
        try {
            const cycles = await CycleModel.findByUserId(req.userId, 24);
            return ApiResponse.success(res, 'Historique récupéré', cycles);
        } catch (error) {
            next(error);
        }
    },

    getPredictions: async (req, res, next) => {
        try {
            const prediction = await PredictionModel.calculateAndSave(req.userId);
            
            if (!prediction) {
                return ApiResponse.notFound(res, 'Pas assez de données pour les prédictions');
            }

            const cycle = await CycleModel.findCurrent(req.userId);
            let currentPhase = 'UNKNOWN';
            let currentCycleDay = null;

            if (cycle) {
                const today = DateHelper.today();
                currentCycleDay = DateHelper.daysBetween(cycle.start_date, today) + 1;
                
                if (currentCycleDay <= 5) currentPhase = 'MENSTRUAL';
                else if (currentCycleDay <= 13) currentPhase = 'FOLLICULAR';
                else if (currentCycleDay <= 15) currentPhase = 'OVULATION';
                else currentPhase = 'LUTEAL';
            }

            return ApiResponse.success(res, 'Prédictions récupérées', {
                ...prediction,
                current_phase: currentPhase,
                current_cycle_day: currentCycleDay
            });
            
        } catch (error) {
            next(error);
        }
    },

    getStats: async (req, res, next) => {
        try {
            const stats = await CycleModel.getStats(req.userId);
            return ApiResponse.success(res, 'Statistiques', stats);
        } catch (error) {
            next(error);
        }
    },

    update: async (req, res, next) => {
        try {
            const { id } = req.params;
            const cycle = await CycleModel.findById(id);
            
            if (!cycle || cycle.user_id !== req.userId) {
                return ApiResponse.notFound(res, 'Cycle non trouvé');
            }

            const updated = await CycleModel.update(id, req.body);
            await PredictionModel.calculateAndSave(req.userId);

            return ApiResponse.success(res, 'Cycle mis à jour', updated);
            
        } catch (error) {
            next(error);
        }
    },

    delete: async (req, res, next) => {
        try {
            const { id } = req.params;
            const cycle = await CycleModel.findById(id);
            
            if (!cycle || cycle.user_id !== req.userId) {
                return ApiResponse.notFound(res, 'Cycle non trouvé');
            }

            await CycleModel.delete(id);
            await PredictionModel.calculateAndSave(req.userId);

            return ApiResponse.success(res, 'Cycle supprimé');
            
        } catch (error) {
            next(error);
        }
    }
};

module.exports = cycleController;
