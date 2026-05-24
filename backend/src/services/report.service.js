/**
 * SERVICE DE GÉNÉRATION DE RAPPORTS
 * 
 * RÔLE : Générer des rapports pour les utilisatrices
 * 
 * Types de rapports :
 * - Rapport mensuel : Résumé du mois
 * - Rapport de cycle : Détail d'un cycle complet
 * - Rapport de santé : Tendance sur plusieurs mois
 * - Export PDF : Document partageable avec un médecin
 */

const pool = require('../config/database');
const dateHelper = require('../utils/dateHelper');
const statisticsHelper = require('../utils/statisticsHelper');

class ReportService {
    
    /**
     * Générer un rapport mensuel
     * @param {string} userId - ID utilisateur
     * @param {number} year - Année
     * @param {number} month - Mois (1-12)
     */
    async generateMonthlyReport(userId, year, month) {
        const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
        const endDate = `${year}-${String(month).padStart(2, '0')}-31`;
        
        // Récupérer les logs du mois
        const [logs] = await pool.execute(
            `SELECT * FROM daily_logs 
             WHERE user_id = ? AND log_date BETWEEN ? AND ?
             ORDER BY log_date ASC`,
            [userId, startDate, endDate]
        );
        
        // Récupérer les symptômes du mois
        const [symptoms] = await pool.execute(
            `SELECT s.name, s.category, COUNT(*) as count
             FROM daily_symptoms ds
             JOIN symptoms s ON ds.symptom_id = s.id
             JOIN daily_logs dl ON ds.daily_log_id = dl.id
             WHERE dl.user_id = ? AND dl.log_date BETWEEN ? AND ?
             GROUP BY s.id, s.name, s.category
             ORDER BY count DESC`,
            [userId, startDate, endDate]
        );
        
        // Calculer les statistiques
        const stats = this.calculateMonthlyStats(logs);
        
        return {
            period: {
                month: month,
                year: year,
                start_date: startDate,
                end_date: endDate
            },
            summary: {
                total_days_logged: logs.length,
                days_with_flow: logs.filter(l => l.period_flow !== 'NONE').length,
                days_with_symptoms: logs.filter(l => l.symptom_count > 0).length,
                most_common_mood: this.getMostCommonMood(logs),
                average_sleep: statisticsHelper.avg(logs.filter(l => l.sleep_hours).map(l => l.sleep_hours)),
                average_weight: statisticsHelper.avg(logs.filter(l => l.weight).map(l => l.weight)),
                average_temperature: statisticsHelper.avg(logs.filter(l => l.temperature).map(l => l.temperature))
            },
            symptoms: {
                total_unique: symptoms.length,
                most_frequent: symptoms.slice(0, 5),
                by_category: this.groupByCategory(symptoms)
            },
            daily_logs: logs.map(log => ({
                date: log.log_date,
                flow: log.period_flow,
                mood: log.mood,
                weight: log.weight,
                temperature: log.temperature,
                sleep_hours: log.sleep_hours,
                sleep_quality: log.sleep_quality,
                has_notes: !!log.notes
            })),
            generated_at: new Date().toISOString()
        };
    }
    
    /**
     * Générer un rapport de cycle complet
     */
    async generateCycleReport(userId, cycleId) {
        const [cycle] = await pool.execute(
            'SELECT * FROM cycles WHERE id = ? AND user_id = ?',
            [cycleId, userId]
        );
        
        if (!cycle.length) return null;
        
        const c = cycle[0];
        
        // Récupérer tous les logs du cycle
        const [logs] = await pool.execute(
            `SELECT dl.*, 
                    (SELECT COUNT(*) FROM daily_symptoms ds WHERE ds.daily_log_id = dl.id) as symptom_count
             FROM daily_logs dl
             WHERE dl.user_id = ? AND dl.log_date BETWEEN ? AND ?
             ORDER BY dl.log_date ASC`,
            [userId, c.start_date, c.end_date || dateHelper.today()]
        );
        
        return {
            cycle: {
                id: c.id,
                start_date: c.start_date,
                end_date: c.end_date,
                cycle_length: c.cycle_length,
                period_length: c.period_length,
                status: c.status
            },
            phase_analysis: this.analyzePhases(logs, c.start_date),
            daily_logs: logs,
            summary: this.calculateMonthlyStats(logs),
            generated_at: new Date().toISOString()
        };
    }
    
    /**
     * Générer un rapport de tendances (3-6 mois)
     */
    async generateTrendReport(userId, months = 6) {
        const startDate = dateHelper.addDays(dateHelper.today(), -months * 30);
        
        const [cycles] = await pool.execute(
            `SELECT * FROM cycles 
             WHERE user_id = ? AND start_date >= ? 
             ORDER BY start_date ASC`,
            [userId, startDate]
        );
        
        const [symptoms] = await pool.execute(
            `SELECT s.name, s.category, COUNT(*) as count, 
                    MONTH(dl.log_date) as month, YEAR(dl.log_date) as year
             FROM daily_symptoms ds
             JOIN symptoms s ON ds.symptom_id = s.id
             JOIN daily_logs dl ON ds.daily_log_id = dl.id
             WHERE dl.user_id = ? AND dl.log_date >= ?
             GROUP BY s.id, s.name, s.category, MONTH(dl.log_date), YEAR(dl.log_date)
             ORDER BY year, month`,
            [userId, startDate]
        );
        
        return {
            period: {
                start: startDate,
                end: dateHelper.today(),
                months_analyzed: months
            },
            cycles: cycles.map(c => ({
                start_date: c.start_date,
                end_date: c.end_date,
                length: c.cycle_length,
                period_length: c.period_length
            })),
            cycle_trends: {
                average_length: statisticsHelper.avg(cycles.map(c => c.cycle_length).filter(Boolean)),
                median_length: statisticsHelper.median(cycles.map(c => c.cycle_length).filter(Boolean)),
                min_length: Math.min(...cycles.map(c => c.cycle_length).filter(Boolean)),
                max_length: Math.max(...cycles.map(c => c.cycle_length).filter(Boolean)),
                regularity_score: this.calculateRegularityScore(cycles)
            },
            symptom_trends: symptoms,
            generated_at: new Date().toISOString()
        };
    }
    
    /**
     * Calculer les statistiques mensuelles
     */
    calculateMonthlyStats(logs) {
        if (!logs.length) return null;
        
        return {
            total_entries: logs.length,
            flow_distribution: {
                none: logs.filter(l => l.period_flow === 'NONE').length,
                spotting: logs.filter(l => l.period_flow === 'SPOTTING').length,
                light: logs.filter(l => l.period_flow === 'LIGHT').length,
                medium: logs.filter(l => l.period_flow === 'MEDIUM').length,
                heavy: logs.filter(l => l.period_flow === 'HEAVY').length
            }
        };
    }
    
    /**
     * Analyser les phases du cycle
     */
    analyzePhases(logs, cycleStartDate) {
        const phases = {
            menstrual: { days: [], symptoms: [] },
            follicular: { days: [], symptoms: [] },
            ovulation: { days: [], symptoms: [] },
            luteal: { days: [], symptoms: [] }
        };
        
        logs.forEach(log => {
            const day = dateHelper.daysBetween(cycleStartDate, log.log_date) + 1;
            let phase;
            if (day <= 5) phase = 'menstrual';
            else if (day <= 13) phase = 'follicular';
            else if (day <= 15) phase = 'ovulation';
            else phase = 'luteal';
            
            phases[phase].days.push({
                date: log.log_date,
                day: day,
                flow: log.period_flow,
                mood: log.mood
            });
        });
        
        return phases;
    }
    
    /**
     * Trouver l'humeur la plus fréquente
     */
    getMostCommonMood(logs) {
        const moods = logs.filter(l => l.mood).map(l => l.mood);
        if (!moods.length) return null;
        
        const counts = {};
        moods.forEach(m => counts[m] = (counts[m] || 0) + 1);
        
        return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
    }
    
    /**
     * Grouper les symptômes par catégorie
     */
    groupByCategory(symptoms) {
        const grouped = {};
        symptoms.forEach(s => {
            if (!grouped[s.category]) {
                grouped[s.category] = [];
            }
            grouped[s.category].push(s);
        });
        return grouped;
    }
    
    /**
     * Calculer un score de régularité (0-100)
     */
    calculateRegularityScore(cycles) {
        const lengths = cycles.map(c => c.cycle_length).filter(Boolean);
        if (lengths.length < 2) return 0;
        
        const avg = statisticsHelper.avg(lengths);
        const variance = lengths.reduce((sum, l) => sum + Math.pow(l - avg, 2), 0) / lengths.length;
        const stdDev = Math.sqrt(variance);
        
        // Score basé sur l'écart-type (plus petit = plus régulier)
        const score = Math.max(0, 100 - stdDev * 10);
        return Math.round(score);
    }
}

module.exports = new ReportService();