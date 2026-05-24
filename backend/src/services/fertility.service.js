/**
 * SERVICE DE FERTILITÉ
 * 
 * RÔLE : Calculs avancés liés à la fertilité
 * 
 * Méthodes supportées :
 * - Méthode du calendrier (Ogino-Knaus)
 * - Méthode de la température basale
 * - Méthode de la glaire cervicale (Billings)
 * - Méthode symptothermique (combinaison)
 */

const dateHelper = require('../utils/dateHelper');

class FertilityService {
    
    /**
     * Calcule la date d'ovulation estimée
     * Basé sur : Ovulation = Prochaines règles - 14 jours
     */
    calculateOvulationDate(predictedPeriodStart) {
        const startDate = new Date(predictedPeriodStart);
        const ovulationDate = new Date(startDate);
        ovulationDate.setDate(ovulationDate.getDate() - 14);
        return ovulationDate.toISOString().split('T')[0];
    }
    
    /**
     * Calcule la fenêtre fertile complète
     * Fenêtre = 5 jours avant ovulation + jour d'ovulation + 1 jour après
     */
    calculateFertileWindow(ovulationDate) {
        const ovDate = new Date(ovulationDate);
        
        const start = new Date(ovDate);
        start.setDate(start.getDate() - 5);
        
        const end = new Date(ovDate);
        end.setDate(end.getDate() + 1);
        
        return {
            start: start.toISOString().split('T')[0],
            end: end.toISOString().split('T')[0],
            ovulation: ovulationDate,
            peak_fertility: [
                new Date(ovDate.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                ovulationDate
            ]
        };
    }
    
    /**
     * Analyse la température basale pour détecter l'ovulation
     * L'ovulation est confirmée si la température augmente de 0.3°C 
     * pendant 3 jours consécutifs
     */
    analyzeBasalTemperature(temperatures) {
        if (!temperatures || temperatures.length < 6) {
            return { ovulation_detected: false, confidence: 0 };
        }
        
        // Chercher une augmentation soutenue
        const recent = temperatures.slice(-6);
        let shiftDetected = false;
        let shiftDay = null;
        
        for (let i = 2; i < recent.length; i++) {
            const avgBefore = (recent[i-2].temp + recent[i-1].temp) / 2;
            const avgAfter = (recent[i].temp + (recent[i+1]?.temp || recent[i].temp)) / 2;
            
            if (avgAfter - avgBefore >= 0.3) {
                shiftDetected = true;
                shiftDay = recent[i].date;
                break;
            }
        }
        
        return {
            ovulation_detected: shiftDetected,
            ovulation_date: shiftDay,
            confidence: shiftDetected ? 0.8 : 0.2,
            method: 'BASAL_TEMPERATURE'
        };
    }
    
    /**
     * Analyse la glaire cervicale
     * Glaire "blanc d'œuf" = pic de fertilité
     */
    analyzeCervicalMucus(mucusData) {
        if (!mucusData || mucusData.length === 0) {
            return { peak_detected: false };
        }
        
        // Chercher les jours avec glaire "egg_white"
        const eggWhiteDays = mucusData.filter(m => m.type === 'egg_white');
        
        if (eggWhiteDays.length > 0) {
            const lastEggWhite = eggWhiteDays[eggWhiteDays.length - 1];
            return {
                peak_detected: true,
                peak_day: lastEggWhite.date,
                ovulation_estimated: dateHelper.addDays(lastEggWhite.date, 1),
                confidence: 0.7
            };
        }
        
        return { peak_detected: false, confidence: 0.3 };
    }
    
    /**
     * Combine toutes les méthodes pour une prédiction plus fiable
     */
    combineMethods(calendarPrediction, temperatureAnalysis, mucusAnalysis) {
        let confidence = 0.3; // Base : méthode calendrier seule
        let recommendedDate = calendarPrediction.ovulation_date;
        
        // Ajouter la confiance de la température
        if (temperatureAnalysis.ovulation_detected) {
            confidence += 0.3;
            if (temperatureAnalysis.ovulation_date) {
                recommendedDate = temperatureAnalysis.ovulation_date;
            }
        }
        
        // Ajouter la confiance de la glaire
        if (mucusAnalysis.peak_detected) {
            confidence += 0.2;
            if (mucusAnalysis.ovulation_estimated) {
                recommendedDate = mucusAnalysis.ovulation_estimated;
            }
        }
        
        return {
            recommended_ovulation_date: recommendedDate,
            confidence: Math.min(confidence, 1.0),
            methods_used: {
                calendar: true,
                temperature: temperatureAnalysis.ovulation_detected,
                mucus: mucusAnalysis.peak_detected
            }
        };
    }
    
    /**
     * Calcule la probabilité de conception par jour du cycle
     */
    getConceptionProbability(cycleDay) {
        const probabilities = {
            8: 0.01, 9: 0.05, 10: 0.10, 11: 0.15, 12: 0.20,
            13: 0.25, 14: 0.30, 15: 0.20, 16: 0.10, 17: 0.05
        };
        
        return {
            cycle_day: cycleDay,
            probability: probabilities[cycleDay] || 0.01,
            is_fertile: cycleDay >= 10 && cycleDay <= 17,
            is_peak: cycleDay === 14
        };
    }
}

module.exports = new FertilityService();