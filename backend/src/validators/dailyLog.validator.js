/**
 * VALIDATEUR DU JOURNAL QUOTIDIEN
 * 
 * RÔLE : Valider les données de saisie quotidienne
 */

const validators = require('../utils/validators');

class DailyLogValidator {
    
    /**
     * Valider la création/mise à jour d'un log
     */
    static validate(data) {
        const errors = [];
        
        // Date du log (optionnelle, aujourd'hui par défaut)
        if (data.log_date && !validators.isDate(data.log_date)) {
            errors.push({ field: 'log_date', message: 'Format de date invalide (YYYY-MM-DD)' });
        } else if (data.log_date) {
            const logDate = new Date(data.log_date);
            const today = new Date();
            if (logDate > today) {
                errors.push({ field: 'log_date', message: 'La date ne peut pas être dans le futur' });
            }
        }
        
        // Flux menstruel
        if (data.period_flow !== undefined) {
            const validFlows = ['NONE', 'SPOTTING', 'LIGHT', 'MEDIUM', 'HEAVY'];
            if (!validFlows.includes(data.period_flow)) {
                errors.push({ field: 'period_flow', message: `Valeur invalide. Valide: ${validFlows.join(', ')}` });
            }
        }
        
        // Poids (30-300 kg)
        if (data.weight !== undefined && data.weight !== null) {
            const weight = parseFloat(data.weight);
            if (isNaN(weight)) {
                errors.push({ field: 'weight', message: 'Le poids doit être un nombre' });
            } else if (weight < 30 || weight > 300) {
                errors.push({ field: 'weight', message: 'Poids invalide (30-300 kg)' });
            }
        }
        
        // Température basale (35-42°C)
        if (data.temperature !== undefined && data.temperature !== null) {
            const temp = parseFloat(data.temperature);
            if (isNaN(temp)) {
                errors.push({ field: 'temperature', message: 'La température doit être un nombre' });
            } else if (temp < 35 || temp > 42) {
                errors.push({ field: 'temperature', message: 'Température invalide (35-42°C)' });
            }
        }
        
        // Heures de sommeil (0-24h)
        if (data.sleep_hours !== undefined && data.sleep_hours !== null) {
            const hours = parseFloat(data.sleep_hours);
            if (isNaN(hours)) {
                errors.push({ field: 'sleep_hours', message: 'Doit être un nombre' });
            } else if (hours < 0 || hours > 24) {
                errors.push({ field: 'sleep_hours', message: 'Heures de sommeil invalides (0-24h)' });
            }
        }
        
        // Qualité du sommeil
        if (data.sleep_quality !== undefined && data.sleep_quality !== null) {
            const validQualities = ['POOR', 'FAIR', 'GOOD', 'EXCELLENT'];
            if (!validQualities.includes(data.sleep_quality)) {
                errors.push({ field: 'sleep_quality', message: `Valeur invalide. Valide: ${validQualities.join(', ')}` });
            }
        }
        
        // Activité sexuelle
        if (data.sexual_activity !== undefined && data.sexual_activity !== null) {
            const validActivities = ['NONE', 'PROTECTED', 'UNPROTECTED'];
            if (!validActivities.includes(data.sexual_activity)) {
                errors.push({ field: 'sexual_activity', message: `Valeur invalide. Valide: ${validActivities.join(', ')}` });
            }
        }
        
        // Test d'ovulation
        if (data.ovulation_test !== undefined && data.ovulation_test !== null) {
            const validResults = ['NEGATIVE', 'POSITIVE', 'INDETERMINATE'];
            if (!validResults.includes(data.ovulation_test)) {
                errors.push({ field: 'ovulation_test', message: `Résultat invalide. Valide: ${validResults.join(', ')}` });
            }
        }
        
        // Test de grossesse
        if (data.pregnancy_test !== undefined && data.pregnancy_test !== null) {
            const validResults = ['NEGATIVE', 'POSITIVE', 'INDETERMINATE'];
            if (!validResults.includes(data.pregnancy_test)) {
                errors.push({ field: 'pregnancy_test', message: `Résultat invalide. Valide: ${validResults.join(', ')}` });
            }
        }
        
        // Symptômes (tableau)
        if (data.symptoms !== undefined) {
            if (!Array.isArray(data.symptoms)) {
                errors.push({ field: 'symptoms', message: 'Les symptômes doivent être un tableau' });
            } else {
                data.symptoms.forEach((symptom, index) => {
                    if (!symptom.id) {
                        errors.push({ field: `symptoms[${index}].id`, message: 'ID du symptôme requis' });
                    }
                    if (symptom.intensity && !['MILD', 'MODERATE', 'SEVERE'].includes(symptom.intensity)) {
                        errors.push({ field: `symptoms[${index}].intensity`, message: 'Intensité invalide' });
                    }
                });
                
                if (data.symptoms.length > 20) {
                    errors.push({ field: 'symptoms', message: 'Maximum 20 symptômes par jour' });
                }
            }
        }
        
        // Médicaments
        if (data.pill_taken !== undefined && typeof data.pill_taken !== 'boolean') {
            errors.push({ field: 'pill_taken', message: 'Doit être un booléen' });
        }
        
        // Notes
        if (data.notes && data.notes.length > 5000) {
            errors.push({ field: 'notes', message: 'Notes trop longues (max 5000 caractères)' });
        }
        
        // Notes médicaments
        if (data.medication_notes && data.medication_notes.length > 2000) {
            errors.push({ field: 'medication_notes', message: 'Notes trop longues (max 2000 caractères)' });
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
}

module.exports = DailyLogValidator;