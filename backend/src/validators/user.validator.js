/**
 * VALIDATEUR UTILISATEUR
 * 
 * RÔLE : Valider les données de mise à jour du profil
 */

class UserValidator {
    
    /**
     * Valider la mise à jour du profil
     */
    static validateUpdate(data) {
        const errors = [];
        
        // Name
        if (data.name !== undefined) {
            if (data.name.length < 2) {
                errors.push({ field: 'name', message: 'Le nom doit contenir au moins 2 caractères' });
            }
            if (data.name.length > 100) {
                errors.push({ field: 'name', message: 'Nom trop long (max 100 caractères)' });
            }
        }
        
        // Age
        if (data.age !== undefined) {
            const age = parseInt(data.age);
            if (isNaN(age)) {
                errors.push({ field: 'age', message: 'L\'âge doit être un nombre' });
            } else if (age < 10 || age > 120) {
                errors.push({ field: 'age', message: 'Âge invalide (doit être entre 10 et 120)' });
            }
        }
        
        // Objective
        if (data.objective !== undefined) {
            const validObjectives = ['TRACKING', 'CONCEPTION', 'PREGNANCY'];
            if (!validObjectives.includes(data.objective)) {
                errors.push({ field: 'objective', message: `Objectif invalide. Valide: ${validObjectives.join(', ')}` });
            }
        }
        
        // avg_cycle_length
        if (data.avg_cycle_length !== undefined) {
            const length = parseInt(data.avg_cycle_length);
            if (isNaN(length)) {
                errors.push({ field: 'avg_cycle_length', message: 'Doit être un nombre' });
            } else if (length < 15 || length > 45) {
                errors.push({ field: 'avg_cycle_length', message: 'Durée de cycle invalide (15-45 jours)' });
            }
        }
        
        // avg_period_length
        if (data.avg_period_length !== undefined) {
            const length = parseInt(data.avg_period_length);
            if (isNaN(length)) {
                errors.push({ field: 'avg_period_length', message: 'Doit être un nombre' });
            } else if (length < 1 || length > 10) {
                errors.push({ field: 'avg_period_length', message: 'Durée de règles invalide (1-10 jours)' });
            }
        }
        
        // Theme
        if (data.theme !== undefined) {
            if (!['LIGHT', 'DARK'].includes(data.theme)) {
                errors.push({ field: 'theme', message: 'Thème invalide. Valide: LIGHT, DARK' });
            }
        }
        
        // Language
        if (data.language !== undefined) {
            const validLanguages = ['fr', 'en', 'ar', 'es', 'pt'];
            if (!validLanguages.includes(data.language)) {
                errors.push({ field: 'language', message: `Langue invalide. Valide: ${validLanguages.join(', ')}` });
            }
        }
        
        // Notification enabled
        if (data.notification_enabled !== undefined) {
            if (typeof data.notification_enabled !== 'boolean') {
                errors.push({ field: 'notification_enabled', message: 'Doit être un booléen (true/false)' });
            }
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
}

module.exports = UserValidator;