/**
 * SERVICE DE PRÉDICTION DE CYCLE
 * 
 * RÔLE : Calculer les prédictions basées sur l'historique
 * 
 * Algorithmes :
 * 1. Méthode du calendrier (basée sur la moyenne des cycles)
 * 2. Méthode de la température basale (si données disponibles)
 * 3. Méthode de la glaire cervicale (si données disponibles)
 * 
 * Formules :
 * - Prochaines règles = Dernière date de règles + Durée moyenne du cycle
 * - Ovulation = Prochaines règles - 14 jours
 * - Fenêtre fertile = Ovulation - 5 jours à Ovulation + 1 jour
 * - Phase folliculaire = Jours 1 à 13
 * - Phase lutéale = Jours 15 à 28
 */

const pool = require('../config/database');
const dateHelper = require('../utils/dateHelper');

class CyclePredictionService {
    
    /**
     * Calcule les prédictions pour un utilisateur
     * @param {string} userId - ID de l'utilisateur
     * @returns {Object} Prédictions complètes
     */
    async calculate(userId) {
        // Étape 1 : Récupérer l'historique des cycles complétés
        const cycles = await this.getCompletedCycles(userId);
        
        // Étape 2 : Calculer les moyennes
        const averages = this.calculateAverages(cycles);
        
        // Étape 3 : Trouver la dernière date de règles
        const lastPeriod = await this.getLastPeriodDate(userId);
        
        if (!lastPeriod) {
            return null; // Pas assez de données
        }
        
        // Étape 4 : Calculer les dates futures
        const predictions = this.predictDates(lastPeriod, averages);
        
        // Étape 5 : Calculer le score de confiance
        predictions.confidence_score = this.calculateConfidence(cycles.length);
        predictions.based_on_cycles = cycles.length;
        
        return predictions;
    }
    
    /**
     * Récupère les cycles complétés (max 6 derniers)
     */
    async getCompletedCycles(userId) {
        const [rows] = await pool.execute(
            `SELECT cycle_length, period_length, start_date, end_date
             FROM cycles 
             WHERE user_id = ? AND status = 'COMPLETED' AND cycle_length IS NOT NULL
             ORDER BY start_date DESC 
             LIMIT 6`,
            [userId]
        );
        return rows;
    }
    
    /**
     * Calcule les moyennes (cycle, règles)
     */
    calculateAverages(cycles) {
        if (cycles.length === 0) {
            return { avgCycleLength: 28, avgPeriodLength: 5 };
        }
        
        // Calculer la moyenne simple
        const totalCycleLength = cycles.reduce((sum, c) => sum + (c.cycle_length || 28), 0);
        const totalPeriodLength = cycles.reduce((sum, c) => sum + (c.period_length || 5), 0);
        
        // Calculer la médiane (plus robuste aux valeurs aberrantes)
        const cycleLengths = cycles.map(c => c.cycle_length || 28).sort((a, b) => a - b);
        const periodLengths = cycles.map(c => c.period_length || 5).sort((a, b) => a - b);
        
        const medianCycleLength = this.getMedian(cycleLengths);
        const medianPeriodLength = this.getMedian(periodLengths);
        
        return {
            avgCycleLength: Math.round(totalCycleLength / cycles.length),
            avgPeriodLength: Math.round(totalPeriodLength / cycles.length),
            medianCycleLength: Math.round(medianCycleLength),
            medianPeriodLength: Math.round(medianPeriodLength),
            minCycleLength: cycleLengths[0],
            maxCycleLength: cycleLengths[cycleLengths.length - 1],
            totalCycles: cycles.length
        };
    }
    
    /**
     * Calcule la médiane d'un tableau
     */
    getMedian(arr) {
        const mid = Math.floor(arr.length / 2);
        return arr.length % 2 !== 0 ? arr[mid] : (arr[mid - 1] + arr[mid]) / 2;
    }
    
    /**
     * Récupère la dernière date de règles
     */
    async getLastPeriodDate(userId) {
        // D'abord chercher dans daily_logs
        const [logs] = await pool.execute(
            `SELECT MAX(log_date) as last_date
             FROM daily_logs 
             WHERE user_id = ? AND period_flow IN ('LIGHT', 'MEDIUM', 'HEAVY')`,
            [userId]
        );
        
        if (logs[0]?.last_date) {
            return logs[0].last_date;
        }
        
        // Sinon chercher dans cycles
        const [cycles] = await pool.execute(
            `SELECT start_date 
             FROM cycles 
             WHERE user_id = ? 
             ORDER BY start_date DESC 
             LIMIT 1`,
            [userId]
        );
        
        return cycles[0]?.start_date || null;
    }
    
    /**
     * Calcule les dates futures basées sur la moyenne
     */
    predictDates(lastPeriodDate, averages) {
        const lastDate = new Date(lastPeriodDate);
        const cycleLength = averages.medianCycleLength || averages.avgCycleLength;
        const periodLength = averages.medianPeriodLength || averages.avgPeriodLength;
        
        // Prochaine date de règles
        const predictedStart = new Date(lastDate);
        predictedStart.setDate(predictedStart.getDate() + cycleLength);
        
        // Fin des prochaines règles
        const predictedEnd = new Date(predictedStart);
        predictedEnd.setDate(predictedEnd.getDate() + periodLength);
        
        // Date d'ovulation (14 jours avant les prochaines règles)
        const ovulationDate = new Date(predictedStart);
        ovulationDate.setDate(ovulationDate.getDate() - 14);
        
        // Fenêtre fertile (5 jours avant ovulation + jour ovulation)
        const fertileStart = new Date(ovulationDate);
        fertileStart.setDate(fertileStart.getDate() - 5);
        
        const fertileEnd = new Date(ovulationDate);
        fertileEnd.setDate(fertileEnd.getDate() + 1);
        
        // Phase actuelle
        const today = new Date();
        const daysSinceLastPeriod = Math.ceil((today - lastDate) / (1000 * 60 * 60 * 24));
        
        let currentPhase = 'UNKNOWN';
        if (daysSinceLastPeriod >= 0 && daysSinceLastPeriod <= 5) {
            currentPhase = 'MENSTRUAL';
        } else if (daysSinceLastPeriod <= 13) {
            currentPhase = 'FOLLICULAR';
        } else if (daysSinceLastPeriod <= 15) {
            currentPhase = 'OVULATION';
        } else if (daysSinceLastPeriod <= cycleLength) {
            currentPhase = 'LUTEAL';
        } else {
            currentPhase = 'LATE_LUTEAL'; // Retard de règles
        }
        
        return {
            predicted_period_start: predictedStart.toISOString().split('T')[0],
            predicted_period_end: predictedEnd.toISOString().split('T')[0],
            predicted_ovulation_date: ovulationDate.toISOString().split('T')[0],
            fertile_window_start: fertileStart.toISOString().split('T')[0],
            fertile_window_end: fertileEnd.toISOString().split('T')[0],
            current_phase: currentPhase,
            current_cycle_day: daysSinceLastPeriod + 1,
            days_until_next_period: Math.ceil((predictedStart - today) / (1000 * 60 * 60 * 24)),
            days_until_ovulation: Math.ceil((ovulationDate - today) / (1000 * 60 * 60 * 24)),
            cycle_length_used: cycleLength,
            period_length_used: periodLength,
            algorithm_version: '1.0.0'
        };
    }
    
    /**
     * Calcule le score de confiance (0 à 1)
     */
    calculateConfidence(cycleCount) {
        if (cycleCount >= 6) return 0.95;
        if (cycleCount >= 3) return 0.75;
        if (cycleCount >= 2) return 0.50;
        if (cycleCount >= 1) return 0.30;
        return 0.10;
    }
    
    /**
     * Vérifie si l'utilisatrice est dans sa fenêtre fertile aujourd'hui
     */
    isFertileToday(predictions) {
        const today = dateHelper.today();
        return today >= predictions.fertile_window_start && 
               today <= predictions.fertile_window_end;
    }
    
    /**
     * Vérifie si les règles sont en retard
     */
    isPeriodLate(predictions) {
        const today = dateHelper.today();
        return today > predictions.predicted_period_start;
    }
}

module.exports = new CyclePredictionService();