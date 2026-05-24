const { DailyLogModel } = require('../models');
const ApiResponse = require('../utils/apiResponse');
const DateHelper = require('../utils/dateHelper');

const dailyLogController = {
    
    createOrUpdate: async (req, res, next) => {
        try {
            const { log_date, symptoms, ...logData } = req.body;
            const date = log_date || DateHelper.today();

            // Valider la date
            if (log_date && !DateHelper.isValid(log_date)) {
                return ApiResponse.badRequest(res, 'Format de date invalide (YYYY-MM-DD)');
            }

            // Valider le poids
            if (logData.weight && (logData.weight < 30 || logData.weight > 300)) {
                return ApiResponse.badRequest(res, 'Poids invalide (30-300 kg)');
            }

            // Valider la température
            if (logData.temperature && (logData.temperature < 35 || logData.temperature > 42)) {
                return ApiResponse.badRequest(res, 'Température invalide (35-42°C)');
            }

            // Créer ou mettre à jour le log
            const log = await DailyLogModel.createOrUpdate(req.userId, {
                ...logData,
                log_date: date
            });

            // Gérer les symptômes
            if (symptoms && Array.isArray(symptoms)) {
                await DailyLogModel.clearSymptoms(log.id);
                for (const symptom of symptoms) {
                    if (symptom.id) {
                        await DailyLogModel.addSymptom(
                            log.id,
                            symptom.id,
                            symptom.intensity || 'MODERATE'
                        );
                    }
                }
            }

            // Récupérer le log complet
            const fullLog = await DailyLogModel.findWithSymptoms(log.id);
            
            console.log(`📝 Journal ${date} enregistré pour user ${req.userId}`);
            return ApiResponse.success(res, 'Journal enregistré ✅', fullLog);
            
        } catch (error) {
            next(error);
        }
    },

    getByDate: async (req, res, next) => {
        try {
            const { date } = req.params;

            if (!DateHelper.isValid(date)) {
                return ApiResponse.badRequest(res, 'Format de date invalide');
            }

            const log = await DailyLogModel.findByUserAndDate(req.userId, date);
            
            if (!log) {
                return ApiResponse.success(res, 'Aucun journal pour cette date', {
                    log_date: date,
                    has_entry: false
                });
            }

            const fullLog = await DailyLogModel.findWithSymptoms(log.id);
            return ApiResponse.success(res, 'Journal récupéré', fullLog);
            
        } catch (error) {
            next(error);
        }
    },

    getToday: async (req, res, next) => {
        try {
            const today = DateHelper.today();
            const log = await DailyLogModel.findByUserAndDate(req.userId, today);
            
            if (!log) {
                return ApiResponse.success(res, 'Pas de journal aujourd\'hui', {
                    log_date: today,
                    has_entry: false
                });
            }

            const fullLog = await DailyLogModel.findWithSymptoms(log.id);
            return ApiResponse.success(res, 'Journal du jour', fullLog);
            
        } catch (error) {
            next(error);
        }
    },

    getByMonth: async (req, res, next) => {
        try {
            const { year, month } = req.params;
            const y = parseInt(year);
            const m = parseInt(month);
            
            if (isNaN(y) || isNaN(m) || m < 1 || m > 12) {
                return ApiResponse.badRequest(res, 'Année ou mois invalide');
            }

            const startDate = `${y}-${String(m).padStart(2, '0')}-01`;
            const endDate = `${y}-${String(m).padStart(2, '0')}-31`;

            const pool = require('../config/database');
            const [logs] = await pool.execute(
                `SELECT * FROM daily_logs 
                 WHERE user_id = ? AND log_date BETWEEN ? AND ?
                 ORDER BY log_date ASC`,
                [req.userId, startDate, endDate]
            );

            return ApiResponse.success(res, 'Journaux du mois', {
                month: m,
                year: y,
                total_entries: logs.length,
                logs
            });
            
        } catch (error) {
            next(error);
        }
    },

    getStats: async (req, res, next) => {
        try {
            const pool = require('../config/database');
            const { days = 30 } = req.query;

            const startDate = DateHelper.addDays(DateHelper.today(), -parseInt(days));

            const [stats] = await pool.execute(
                `SELECT 
                    COUNT(*) as total_logs,
                    COUNT(DISTINCT log_date) as days_logged,
                    AVG(weight) as avg_weight,
                    AVG(temperature) as avg_temperature,
                    AVG(sleep_hours) as avg_sleep,
                    SUM(CASE WHEN period_flow != 'NONE' THEN 1 ELSE 0 END) as days_with_flow
                 FROM daily_logs 
                 WHERE user_id = ? AND log_date >= ?`,
                [req.userId, startDate]
            );

            return ApiResponse.success(res, 'Statistiques', stats[0]);
            
        } catch (error) {
            next(error);
        }
    }
};

module.exports = dailyLogController;
