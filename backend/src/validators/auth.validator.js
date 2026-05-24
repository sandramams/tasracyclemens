/**
 * VALIDATEUR D'AUTHENTIFICATION
 * 
 * RÔLE : Valider les données des requêtes d'authentification
 * avant qu'elles n'atteignent le contrôleur
 * 
 * Règles :
 * - Email : format valide, requis
 * - Password : 8+ caractères, au moins 1 chiffre, 1 lettre
 * - Name : 2-100 caractères
 */

const validators = require('../utils/validators');

class AuthValidator {
    
    /**
     * Valider les données d'inscription
     * @param {Object} data - { email, password, name, date_of_birth? }
     * @returns {Object} { valid: boolean, errors: Array }
     */
    static validateRegister(data) {
        const errors = [];
        
        // Email
        if (!data.email) {
            errors.push({ field: 'email', message: 'L\'email est requis' });
        } else if (!validators.isEmail(data.email)) {
            errors.push({ field: 'email', message: 'Format d\'email invalide' });
        } else if (data.email.length > 255) {
            errors.push({ field: 'email', message: 'Email trop long (max 255 caractères)' });
        }
        
        // Mot de passe
        if (!data.password) {
            errors.push({ field: 'password', message: 'Le mot de passe est requis' });
        } else {
            if (data.password.length < 8) {
                errors.push({ field: 'password', message: 'Le mot de passe doit contenir au moins 8 caractères' });
            }
            if (data.password.length > 128) {
                errors.push({ field: 'password', message: 'Mot de passe trop long (max 128 caractères)' });
            }
            if (!/[A-Za-z]/.test(data.password)) {
                errors.push({ field: 'password', message: 'Le mot de passe doit contenir au moins une lettre' });
            }
            if (!/[0-9]/.test(data.password)) {
                errors.push({ field: 'password', message: 'Le mot de passe doit contenir au moins un chiffre' });
            }
            if (data.password.includes(' ')) {
                errors.push({ field: 'password', message: 'Le mot de passe ne doit pas contenir d\'espaces' });
            }
        }
        
        // Nom
        if (!data.name) {
            errors.push({ field: 'name', message: 'Le nom est requis' });
        } else if (data.name.length < 2) {
            errors.push({ field: 'name', message: 'Le nom doit contenir au moins 2 caractères' });
        } else if (data.name.length > 100) {
            errors.push({ field: 'name', message: 'Nom trop long (max 100 caractères)' });
        }
        
        // Date de naissance (optionnelle)
        if (data.date_of_birth) {
            if (!validators.isDate(data.date_of_birth)) {
                errors.push({ field: 'date_of_birth', message: 'Format de date invalide (YYYY-MM-DD)' });
            } else {
                const birthDate = new Date(data.date_of_birth);
                const today = new Date();
                const age = today.getFullYear() - birthDate.getFullYear();
                
                if (birthDate > today) {
                    errors.push({ field: 'date_of_birth', message: 'La date ne peut pas être dans le futur' });
                } else if (age < 10) {
                    errors.push({ field: 'date_of_birth', message: 'Vous devez avoir au moins 10 ans' });
                } else if (age > 120) {
                    errors.push({ field: 'date_of_birth', message: 'Date de naissance invalide' });
                }
            }
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
    
    /**
     * Valider les données de connexion
     * @param {Object} data - { email, password }
     * @returns {Object} { valid: boolean, errors: Array }
     */
    static validateLogin(data) {
        const errors = [];
        
        if (!data.email) {
            errors.push({ field: 'email', message: 'L\'email est requis' });
        } else if (!validators.isEmail(data.email)) {
            errors.push({ field: 'email', message: 'Format d\'email invalide' });
        }
        
        if (!data.password) {
            errors.push({ field: 'password', message: 'Le mot de passe est requis' });
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
    
    /**
     * Valider la demande de mot de passe oublié
     */
    static validateForgotPassword(data) {
        const errors = [];
        
        if (!data.email) {
            errors.push({ field: 'email', message: 'L\'email est requis' });
        } else if (!validators.isEmail(data.email)) {
            errors.push({ field: 'email', message: 'Format d\'email invalide' });
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
    
    /**
     * Valider la réinitialisation de mot de passe
     */
    static validateResetPassword(data) {
        const errors = [];
        
        if (!data.token) {
            errors.push({ field: 'token', message: 'Le token est requis' });
        }
        
        if (!data.newPassword) {
            errors.push({ field: 'newPassword', message: 'Le nouveau mot de passe est requis' });
        } else {
            if (data.newPassword.length < 8) {
                errors.push({ field: 'newPassword', message: '8 caractères minimum' });
            }
            if (!/[A-Za-z]/.test(data.newPassword)) {
                errors.push({ field: 'newPassword', message: 'Doit contenir au moins une lettre' });
            }
            if (!/[0-9]/.test(data.newPassword)) {
                errors.push({ field: 'newPassword', message: 'Doit contenir au moins un chiffre' });
            }
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
    
    /**
     * Valider le refresh token
     */
    static validateRefreshToken(data) {
        const errors = [];
        
        if (!data.refreshToken) {
            errors.push({ field: 'refreshToken', message: 'Le refresh token est requis' });
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
    
    /**
     * Valider la suppression de compte
     */
    static validateDeleteAccount(data) {
        const errors = [];
        
        if (!data.password) {
            errors.push({ field: 'password', message: 'Le mot de passe est requis pour confirmer' });
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
}

module.exports = AuthValidator;