/**
 * VALIDATEUR DE RAPPELS
 * 
 * RÔLE : Valider les données de création/modification de rappels
 */

class ReminderValidator {
    
    /**
     * Valider la création d'un rappel
     */
    static validateCreate(data) {
        const errors = [];
        
        // Titre
        if (!data.title) {
            errors.push({ field: 'title', message: 'Le titre est requis' });
        } else if (data.title.length < 2) {
            errors.push({ field: 'title', message: 'Titre trop court (min 2 caractères)' });
        } else if (data.title.length > 200) {
            errors.push({ field: 'title', message: 'Titre trop long (max 200 caractères)' });
        }
        
        // Type
        if (!data.type) {
            errors.push({ field: 'type', message: 'Le type est requis' });
        } else {
            const validTypes = ['period', 'ovulation', 'fertile_window', 'contraceptive_pill', 'medication', 'custom'];
            if (!validTypes.includes(data.type)) {
                errors.push({ field: 'type', message: `Type invalide. Valide: ${validTypes.join(', ')}` });
            }
        }
        
        // Heure du rappel
        if (!data.reminder_time) {
            errors.push({ field: 'reminder_time', message: 'L\'heure du rappel est requise' });
        } else if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(data.reminder_time)) {
            errors.push({ field: 'reminder_time', message: 'Format d\'heure invalide (HH:MM)' });
        }
        
        // Jours avant
        if (data.days_before !== undefined) {
            const days = parseInt(data.days_before);
            if (isNaN(days)) {
                errors.push({ field: 'days_before', message: 'Doit être un nombre' });
            } else if (days < 0 || days > 30) {
                errors.push({ field: 'days_before', message: 'Doit être entre 0 et 30 jours' });
            }
        }
        
        // Récurrence
        if (data.recurrence !== undefined) {
            const validRecurrences = ['once', 'daily', 'weekly', 'monthly', 'cycle_dependent'];
            if (!validRecurrences.includes(data.recurrence)) {
                errors.push({ field: 'recurrence', message: `Récurrence invalide. Valide: ${validRecurrences.join(', ')}` });
            }
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
    
    /**
     * Valider la mise à jour d'un rappel
     */
    static validateUpdate(data) {
        const errors = [];
        
        if (data.title !== undefined && data.title.length < 2) {
            errors.push({ field: 'title', message: 'Titre trop court' });
        }
        
        if (data.type !== undefined) {
            const validTypes = ['period', 'ovulation', 'fertile_window', 'contraceptive_pill', 'medication', 'custom'];
            if (!validTypes.includes(data.type)) {
                errors.push({ field: 'type', message: 'Type invalide' });
            }
        }
        
        if (data.reminder_time && !/^([01]\d|2[0-3]):([0-5]\d)$/.test(data.reminder_time)) {
            errors.push({ field: 'reminder_time', message: 'Format invalide (HH:MM)' });
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
}

module.exports = ReminderValidator;