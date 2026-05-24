/**
 * ÉVÉNEMENTS LIÉS AUX UTILISATEURS
 * 
 * Événements émis :
 * - user.registered     : Nouveau compte créé
 * - user.logged_in      : Connexion réussie
 * - user.profile_updated : Profil mis à jour
 * - user.password_changed : Mot de passe changé
 * - user.password_reset  : Mot de passe réinitialisé
 * - user.deleted        : Compte supprimé
 * - user.logged_out     : Déconnexion
 */

const eventBus = require('./eventBus');

class UserEvents {
    
    /**
     * Émettre quand un utilisateur s'inscrit
     */
    static userRegistered(user) {
        eventBus.emit('user.registered', {
            userId: user.id,
            email: user.email,
            name: user.name,
            timestamp: new Date().toISOString()
        });
    }
    
    /**
     * Émettre quand un utilisateur se connecte
     */
    static userLoggedIn(user) {
        eventBus.emit('user.logged_in', {
            userId: user.id,
            email: user.email,
            timestamp: new Date().toISOString()
        });
    }
    
    /**
     * Émettre quand le profil est mis à jour
     */
    static profileUpdated(userId, changes) {
        eventBus.emit('user.profile_updated', {
            userId,
            changes,
            timestamp: new Date().toISOString()
        });
    }
    
    /**
     * Émettre quand le mot de passe est changé
     */
    static passwordChanged(userId) {
        eventBus.emit('user.password_changed', {
            userId,
            timestamp: new Date().toISOString()
        });
    }
    
    /**
     * Émettre quand le mot de passe est réinitialisé
     */
    static passwordReset(userId, email) {
        eventBus.emit('user.password_reset', {
            userId,
            email,
            timestamp: new Date().toISOString()
        });
    }
    
    /**
     * Émettre quand un compte est supprimé
     */
    static userDeleted(userId, email) {
        eventBus.emit('user.deleted', {
            userId,
            email,
            timestamp: new Date().toISOString()
        });
    }
    
    /**
     * Émettre quand un utilisateur se déconnecte
     */
    static userLoggedOut(userId) {
        eventBus.emit('user.logged_out', {
            userId,
            timestamp: new Date().toISOString()
        });
    }
    
    /**
     * Émettre quand l'email est vérifié
     */
    static emailVerified(userId, email) {
        eventBus.emit('user.email_verified', {
            userId,
            email,
            timestamp: new Date().toISOString()
        });
    }
}

module.exports = UserEvents;