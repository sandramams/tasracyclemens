/**
 * JOB DE NOTIFICATIONS PLANIFIÉES
 * 
 * Exécution : Tous les jours à 8h00
 * 
 * RÔLE : Envoyer les notifications qui ont été planifiées
 * (ex: "Vos règles arrivent dans 2 jours")
 */

const pool = require('../config/database');
const NotificationService = require('../services/notification.service');
const CyclePredictionService = require('../services/cyclePrediction.service');

const notificationJob = {
    
    async execute() {
        console.log('📱 Envoi des notifications planifiées...');
        
        try {
            // Récupérer les utilisatrices qui ont des prédictions
            const [users] = await pool.execute(
                `SELECT DISTINCT u.id, u.name, u.email, u.device_token
                 FROM users u
                 JOIN predictions p ON u.id = p.user_id AND p.is_active = TRUE
                 WHERE u.notification_enabled = TRUE 
                 AND u.deleted_at IS NULL`
            );
            
            console.log(`   👥 ${users.length} utilisatrices à notifier`);
            
            let sentCount = 0;
            
            for (const user of users) {
                try {
                    // Récupérer les prédictions
                    const predictions = await CyclePredictionService.calculate(user.id);
                    
                    if (!predictions) continue;
                    
                    const today = new Date().toISOString().split('T')[0];
                    const daysUntilPeriod = predictions.days_until_next_period;
                    
                    // Notifier si les règles arrivent dans 1, 2 ou 3 jours
                    if (daysUntilPeriod === 1 || daysUntilPeriod === 2 || daysUntilPeriod === 3) {
                        await NotificationService.sendPeriodReminder(user.id);
                        sentCount++;
                    }
                    
                    // Notifier si c'est le jour d'ovulation
                    if (predictions.predicted_ovulation_date === today) {
                        await NotificationService.sendOvulationAlert(
                            user.id, 
                            predictions.predicted_ovulation_date
                        );
                        sentCount++;
                    }
                    
                    // Notifier si début de fenêtre fertile
                    if (predictions.fertile_window_start === today) {
                        await NotificationService.sendFertileWindowAlert(
                            user.id,
                            predictions.fertile_window_start,
                            predictions.fertile_window_end
                        );
                        sentCount++;
                    }
                    
                } catch (error) {
                    console.error(`   Erreur pour ${user.email}:`, error.message);
                }
            }
            
            console.log(` Notifications envoyées : ${sentCount}`);
            
            return { success: true, sent: sentCount };
            
        } catch (error) {
            console.error(' Erreur job notifications:', error.message);
            return { success: false, error: error.message };
        }
    }
};

module.exports = notificationJob;