/**
 * LISTENER D'ANALYTIQUES
 * 
 * RÔLE : Réagir aux événements pour enregistrer des métriques
 * 
 * Écoute tous les événements pour :
 * - Compter les actions
 * - Mesurer l'engagement
 * - Suivre les tendances
 */

const eventBus = require('../events/eventBus');
const pool = require('../config/database');

class AnalyticsListener {
    
    /**
     * Initialiser tous les écouteurs
     */
    static init() {
        console.log('👂 Initialisation des listeners analytics...');
        
        // Compteur d'événements en mémoire
        const counters = {
            registrations: 0,
            logins: 0,
            logsCreated: 0,
            cyclesCreated: 0,
            achievementsUnlocked: 0,
            notificationsSent: 0,
            emailsSent: 0
        };
        
        // Quand un utilisateur s'inscrit
        eventBus.on('user.registered', (data) => {
            counters.registrations++;
            this.logMetric('user_registration', 1, data.userId);
        });
        
        // Quand un utilisateur se connecte
        eventBus.on('user.logged_in', (data) => {
            counters.logins++;
            this.logMetric('user_login', 1, data.userId);
        });
        
        // Quand un log quotidien est créé
        eventBus.on('daily_log.created', (data) => {
            counters.logsCreated++;
            this.logMetric('daily_log_created', 1, data.userId);
        });
        
        // Quand un cycle est créé
        eventBus.on('cycle.created', (data) => {
            counters.cyclesCreated++;
            this.logMetric('cycle_created', 1, data.userId);
        });
        
        // Quand un badge est débloqué
        eventBus.on('achievement.unlocked', (data) => {
            counters.achievementsUnlocked++;
            this.logMetric('achievement_unlocked', 1, data.userId);
        });
        
        // Quand une notification push est envoyée
        eventBus.on('notification.push_sent', (data) => {
            counters.notificationsSent++;
            this.logMetric('push_sent', 1, data.userId);
        });
        
        // Quand un email est envoyé
        eventBus.on('notification.email_sent', (data) => {
            counters.emailsSent++;
            this.logMetric('email_sent', 1, data.userId);
        });
        
        // Afficher les stats toutes les heures
        setInterval(() => {
            if (process.env.NODE_ENV === 'development') {
                console.log('📊 Stats horaires:', {
                    ...counters,
                    timestamp: new Date().toISOString()
                });
            }
        }, 3600000); // 1 heure
        
        console.log('✅ Listeners analytics initialisés');
    }
    
    /**
     * Enregistrer une métrique dans la base
     */
    static async logMetric(metricName, value, userId) {
        try {
            // On pourrait insérer dans une table de métriques
            // Pour l'instant, on log juste en console
            if (process.env.NODE_ENV === 'development') {
                console.log(`   📈 ${metricName}: +${value} (user: ${userId?.substring(0, 8)}...)`);
            }
        } catch (error) {
            // Silencieux pour ne pas perturber le flux principal
        }
    }
    
    /**
     * Récupérer les compteurs actuels
     */
    static getCounters() {
        return counters;
    }
}

module.exports = AnalyticsListener;