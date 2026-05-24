/**
 * VALIDATEUR DE CYCLE
 * 
 * RÔLE : Valider les données des cycles menstruels
 */

const validators = require('../utils/validators');

class CycleValidator {
    
    /**
     * Valider la création d'un cycle
     */
    static validateCreate(data) {
        const errors = [];
        
        // Date de début (requise)
        if (!data.start_date) {
            errors.push({ field: 'start_date', message: 'La date de début est requise' });
        } else if (!validators.isDate(data.start_date)) {
            errors.push({ field: 'start_date', message: 'Format de date invalide (YYYY-MM-DD)' });
        } else {
            const startDate = new Date(data.start_date);
            const today = new Date();
            const maxPast = new Date();
            maxPast.setFullYear(maxPast.getFullYear() - 1); // Max 1 an dans le passé
            
            if (startDate > today) {
                errors.push({ field: 'start_date', message: 'La date ne peut pas être dans le futur' });
            }
            if (startDate < maxPast) {
                errors.push({ field: 'start_date', message: 'La date ne peut pas être antérieure à 1 an' });
            }
        }
        
        // Date de fin (optionnelle)
        if (data.end_date) {
            if (!validators.isDate(data.end_date)) {
                errors.push({ field: 'end_date', message: 'Format de date invalide (YYYY-MM-DD)' });
            } else if (data.start_date && new Date(data.end_date) < new Date(data.start_date)) {
                errors.push({ field: 'end_date', message: 'La date de fin doit être après la date de début' });
            } else if (data.start_date) {
                const diffDays = Math.ceil((new Date(data.end_date) - new Date(data.start_date)) / (1000 * 60 * 60 * 24));
                if (diffDays > 15) {
                    errors.push({ field: 'end_date', message: 'La durée des règles ne peut pas dépasser 15 jours' });
                }
                if (diffDays < 1) {
                    errors.push({ field: 'end_date', message: 'La durée minimale est de 1 jour' });
                }
            }
        }
        
        // Durée du cycle (optionnelle, calculée automatiquement)
        if (data.cycle_length !== undefined) {
            const length = parseInt(data.cycle_length);
            if (isNaN(length)) {
                errors.push({ field: 'cycle_length', message: 'Doit être un nombre' });
            } else if (length < 15 || length > 60) {
                errors.push({ field: 'cycle_length', message: 'Durée de cycle invalide (15-60 jours)' });
            }
        }
        
        // Durée des règles (optionnelle)
        if (data.period_length !== undefined) {
            const length = parseInt(data.period_length);
            if (isNaN(length)) {
                errors.push({ field: 'period_length', message: 'Doit être un nombre' });
            } else if (length < 1 || length > 15) {
                errors.push({ field: 'period_length', message: 'Durée de règles invalide (1-15 jours)' });
            }
        }
        
        // Notes
        if (data.notes && data.notes.length > 2000) {
            errors.push({ field: 'notes', message: 'Notes trop longues (max 2000 caractères)' });
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
    
    /**
     * Valider la mise à jour d'un cycle
     */
    static validateUpdate(data) {
        // Mêmes règles que la création, mais tous les champs sont optionnels
        const errors = [];
        
        if (data.start_date && !validators.isDate(data.start_date)) {
            errors.push({ field: 'start_date', message: 'Format de date invalide' });
        }
        
        if (data.end_date && !validators.isDate(data.end_date)) {
            errors.push({ field: 'end_date', message: 'Format de date invalide' });
        }
        
        if (data.cycle_length !== undefined) {
            const length = parseInt(data.cycle_length);
            if (isNaN(length) || length < 15 || length > 60) {
                errors.push({ field: 'cycle_length', message: 'Valeur invalide (15-60)' });
            }
        }
        
        if (data.period_length !== undefined) {
            const length = parseInt(data.period_length);
            if (isNaN(length) || length < 1 || length > 15) {
                errors.push({ field: 'period_length', message: 'Valeur invalide (1-15)' });
            }
        }
        
        if (data.status !== undefined) {
            if (!['IN_PROGRESS', 'COMPLETED', 'CANCELLED'].includes(data.status)) {
                errors.push({ field: 'status', message: 'Statut invalide' });
            }
        }
        
        if (data.notes && data.notes.length > 2000) {
            errors.push({ field: 'notes', message: 'Notes trop longues (max 2000 caractères)' });
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
}

module.exports = CycleValidator;