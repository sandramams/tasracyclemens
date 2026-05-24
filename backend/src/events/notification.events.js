/**
 * ÉVÉNEMENTS DE NOTIFICATION
 * 
 * Événements émis :
 * - notification.push_sent     : Notification push envoyée
 * - notification.email_sent    : Email envoyé
 * - notification.scheduled     : Notification planifiée
 * - notification.failed        : Échec d'envoi
 */

const eventBus = require('./eventBus');

class NotificationEvents {
    
    /**
     * Notification push envoyée avec succès
     */
    static pushSent(userId, type, messageId) {
        eventBus.emit('notification.push_sent', {
            userId,
            type,
            messageId,
            timestamp: new Date().toISOString()
        });
    }
    
    /**
     * Email envoyé avec succès
     */
    static emailSent(userId, emailType, messageId) {
        eventBus.emit('notification.email_sent', {
            userId,
            emailType,
            messageId,
            timestamp: new Date().toISOString()
        });
    }
    
    /**
     * Notification planifiée pour plus tard
     */
    static notificationScheduled(userId, type, scheduledFor) {
        eventBus.emit('notification.scheduled', {
            userId,
            type,
            scheduledFor,
            timestamp: new Date().toISOString()
        });
    }
    
    /**
     * Échec d'envoi de notification
     */
    static notificationFailed(userId, type, error, channel) {
        eventBus.emit('notification.failed', {
            userId,
            type,
            error: error.message || error,
            channel,
            timestamp: new Date().toISOString()
        });
    }
    
    /**
     * Notification lue par l'utilisateur
     */
    static notificationRead(userId, notificationId) {
        eventBus.emit('notification.read', {
            userId,
            notificationId,
            timestamp: new Date().toISOString()
        });
    }
}

module.exports = NotificationEvents;