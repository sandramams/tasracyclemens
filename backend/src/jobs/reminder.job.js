/**
 * JOB DE RAPPELS
 * 
 * Exécution : Toutes les heures
 * 
 * RÔLE : Vérifier les rappels qui doivent être envoyés maintenant
 * et déclencher les notifications correspondantes
 */

const pool = require('../config/database');
const ReminderService = require('../services/reminder.service');
const NotificationService = require('../services/notification.service');

const reminderJob = {
    
    async execute() {
        console.log('🔔 Vérification des rappels à envoyer...');
        
        try {
            // Récupérer les rappels dus maintenant
            const dueReminders = await ReminderService.getDueReminders();
            
            if (dueReminders.length === 0) {
                console.log('   Aucun rappel à envoyer pour le moment');
                return { success: true, sent: 0 };
            }
            
            console.log(`   📬 ${dueReminders.length} rappels à envoyer`);
            
            let sentCount = 0;
            let errorCount = 0;
            
            // Envoyer chaque rappel
            for (const reminder of dueReminders) {
                try {
                    // Déterminer le type de notification
                    switch (reminder.type) {
                        case 'period':
                            await NotificationService.sendPeriodReminder(reminder.user_id);
                            break;
                        case 'ovulation':
                            await NotificationService.sendOvulationAlert(reminder.user_id);
                            break;
                        case 'pill':
                            await NotificationService.sendPillReminder(reminder.user_id);
                            break;
                        case 'fertile_window':
                            await NotificationService.sendFertileWindowAlert(reminder.user_id);
                            break;
                        case 'daily_tip':
                            // Envoyer une astuce aléatoire
                            const tip = await getRandomTip();
                            if (tip) {
                                await NotificationService.sendDailyTip(reminder.user_id, tip);
                            }
                            break;
                        default:
                            console.log(`   Type inconnu: ${reminder.type}`);
                    }
                    
                    // Marquer comme envoyé
                    await pool.execute(
                        'UPDATE reminders SET last_sent_at = NOW() WHERE id = ?',
                        [reminder.id]
                    );
                    
                    sentCount++;
                    
                } catch (error) {
                    console.error(`   Erreur rappel ${reminder.id}:`, error.message);
                    errorCount++;
                }
            }
            
            console.log(`Rappels envoyés : ${sentCount} succès, ${errorCount} erreurs`);
            
            return { success: true, sent: sentCount, errors: errorCount };
            
        } catch (error) {
            console.error(' Erreur job rappels:', error.message);
            return { success: false, error: error.message };
        }
    }
};

/**
 * Récupérer une astuce aléatoire
 */
async function getRandomTip() {
    try {
        const [tips] = await pool.execute(
            'SELECT content_fr FROM daily_tips WHERE is_active = TRUE ORDER BY RAND() LIMIT 1'
        );
        return tips[0]?.content_fr || null;
    } catch (error) {
        return null;
    }
}

module.exports = reminderJob;