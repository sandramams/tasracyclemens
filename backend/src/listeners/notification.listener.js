/**
 * LISTENER DE NOTIFICATIONS
 * 
 * RÔLE : Réagir aux événements en envoyant des notifications
 * 
 * Écoute :
 * - cycle.created       → Vérifier si règles à venir
 * - period.started      → Notification de début de règles
 * - ovulation.detected  → Notification d'ovulation
 * - achievement.unlocked → Notification de badge
 * - user.registered     → Notification de bienvenue
 */

const eventBus = require('../events/eventBus');
const NotificationService = require('../services/notification.service');
const NotificationEvents = require('../events/notification.events');

class NotificationListener {
    
    /**
     * Initialiser tous les écouteurs
     */
    static init() {
        console.log('👂 Initialisation des listeners de notification...');
        
        // Quand un cycle est créé
        eventBus.on('cycle.created', async (data) => {
            try {
                // Vérifier si les règles arrivent bientôt
                const CyclePredictionService = require('../services/cyclePrediction.service');
                const predictions = await CyclePredictionService.calculate(data.userId);
                
                if (predictions && predictions.days_until_next_period <= 3) {
                    await NotificationService.sendPeriodReminder(data.userId);
                    NotificationEvents.pushSent(data.userId, 'period_reminder', 'auto');
                }
            } catch (error) {
                console.error('❌ Erreur notification cycle.created:', error.message);
            }
        });
        
        // Quand les règles commencent
        eventBus.on('period.started', async (data) => {
            try {
                // On n'envoie pas de notification push pour le début des règles
                // car l'utilisatrice le sait déjà, mais on pourrait envoyer
                // un email avec des conseils
                console.log(`🌸 Règles début pour user ${data.userId}`);
            } catch (error) {
                console.error('❌ Erreur notification period.started:', error.message);
            }
        });
        
        // Quand l'ovulation est détectée
        eventBus.on('ovulation.detected', async (data) => {
            try {
                await NotificationService.sendOvulationAlert(data.userId, data.date);
                NotificationEvents.pushSent(data.userId, 'ovulation_alert', 'auto');
            } catch (error) {
                console.error('❌ Erreur notification ovulation:', error.message);
            }
        });
        
        // Quand la fenêtre fertile commence
        eventBus.on('fertile_window.started', async (data) => {
            try {
                await NotificationService.sendFertileWindowAlert(
                    data.userId, 
                    data.startDate, 
                    data.endDate
                );
                NotificationEvents.pushSent(data.userId, 'fertile_window', 'auto');
            } catch (error) {
                console.error('❌ Erreur notification fertile:', error.message);
            }
        });
        
        // Quand un badge est débloqué
        eventBus.on('achievement.unlocked', async (data) => {
            try {
                await NotificationService.sendAchievementNotification(data.userId, {
                    id: data.achievementId,
                    name: data.achievementName
                });
                NotificationEvents.pushSent(data.userId, 'achievement', 'auto');
            } catch (error) {
                console.error('❌ Erreur notification achievement:', error.message);
            }
        });
        
        // Quand la prédiction est mise à jour
        eventBus.on('prediction.updated', async (data) => {
            try {
                console.log(`🔮 Prédictions mises à jour pour user ${data.userId}`);
                // On pourrait notifier si un changement important est détecté
            } catch (error) {
                console.error('❌ Erreur notification prediction:', error.message);
            }
        });
        
        console.log('✅ Listeners de notification initialisés');
    }
}

module.exports = NotificationListener;