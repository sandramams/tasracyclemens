/**
 * SERVICE D'ANALYTIQUES
 * 
 * RÔLE : Fournir des analyses et tendances avancées
 */

const pool = require('../config/database');
const statisticsHelper = require('../utils/statisticsHelper');

class AnalyticsService {
    
    /**
     * Tableau de bord résumé
     */
    async getDashboard(userId) {
        const today = new Date().toISOString().split('T')[0];
        
        // Nombre total de cycles
        const [cycleCount] = await pool.execute(
            'SELECT COUNT(*) as total FROM cycles WHERE user_id = ?',
            [userId]
        );
        
        // Nombre de logs ce mois
        const [logsThisMonth] = await pool.execute(
            `SELECT COUNT(*) as total FROM daily_logs 
             WHERE user_id = ? AND MONTH(log_date) = MONTH(CURDATE())`,
            [userId]
        );
        
        // Jours consécutifs de saisie
        const streak = await this.calculateStreak(userId);
        
        // Symptôme le plus fréquent
        const [topSymptom] = await pool.execute(
            `SELECT s.name, COUNT(*) as count
             FROM daily_symptoms ds
             JOIN symptoms s ON ds.symptom_id = s.id
             JOIN daily_logs dl ON ds.daily_log_id = dl.id
             WHERE dl.user_id = ?
             GROUP BY s.id, s.name
             ORDER BY count DESC LIMIT 1`,
            [userId]
        );
        
        return {
            total_cycles: cycleCount[0].total,
            logs_this_month: logsThisMonth[0].total,
            current_streak: streak,
            top_symptom: topSymptom[0] || null,
            generated_at: today
        };
    }
    
    /**
     * Calculer la série de jours consécutifs
     */
    async calculateStreak(userId) {
        const [logs] = await pool.execute(
            `SELECT DISTINCT log_date FROM daily_logs 
             WHERE user_id = ? ORDER BY log_date DESC LIMIT 100`,
            [userId]
        );
        
        if (!logs.length) return 0;
        
        let streak = 1;
        const today = new Date();
        
        for (let i = 0; i < logs.length - 1; i++) {
            const current = new Date(logs[i].log_date);
            const next = new Date(logs[i + 1].log_date);
            const diff = Math.ceil((current - next) / (1000 * 60 * 60 * 24));
            
            if (diff === 1) {
                streak++;
            } else {
                break;
            }
        }
        
        return streak;
    }
    
    /**
     * Analyses des cycles
     */
    async getCycleAnalytics(userId) {
        const [cycles] = await pool.execute(
            `SELECT cycle_length, period_length, 
                    DATEDIFF(end_date, start_date) as actual_period_length
             FROM cycles 
             WHERE user_id = ? AND cycle_length IS NOT NULL
             ORDER BY start_date DESC LIMIT 12`,
            [userId]
        );
        
        if (!cycles.length) return null;
        
        const lengths = cycles.map(c => c.cycle_length).filter(Boolean);
        
        return {
            average_cycle_length: statisticsHelper.avg(lengths),
            median_cycle_length: statisticsHelper.median(lengths),
            standard_deviation: this.standardDeviation(lengths),
            cycle_lengths: cycles,
            total_analyzed: cycles.length
        };
    }
    
    /**
     * Analyses des symptômes
     */
    async getSymptomAnalytics(userId, days = 90) {
        const [symptoms] = await pool.execute(
            `SELECT s.name, s.category, COUNT(*) as count,
                    AVG(CASE WHEN ds.intensity='MILD' THEN 1 
                             WHEN ds.intensity='MODERATE' THEN 2 
                             ELSE 3 END) as avg_severity
             FROM daily_symptoms ds
             JOIN symptoms s ON ds.symptom_id = s.id
             JOIN daily_logs dl ON ds.daily_log_id = dl.id
             WHERE dl.user_id = ? AND dl.log_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
             GROUP BY s.id, s.name, s.category
             ORDER BY count DESC`,
            [userId, days]
        );
        
        return {
            period_days: days,
            total_symptoms_logged: symptoms.reduce((s, c) => s + c.count, 0),
            unique_symptoms: symptoms.length,
            top_symptoms: symptoms.slice(0, 10)
        };
    }
    
    /**
     * Calculer l'écart-type
     */
    standardDeviation(arr) {
        if (arr.length < 2) return 0;
        const avg = statisticsHelper.avg(arr);
        const variance = arr.reduce((s, v) => s + Math.pow(v - avg, 2), 0) / (arr.length - 1);
        return Math.sqrt(variance);
    }
}

module.exports = new AnalyticsService();