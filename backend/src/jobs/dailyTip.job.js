/**
 * JOB D'ASTUCE QUOTIDIENNE
 * 
 * Exécution : Tous les jours à 9h00
 * 
 * RÔLE : Envoyer une astuce personnalisée selon la phase du cycle
 */

const pool = require('../config/database');
const NotificationService = require('../services/notification.service');
const CyclePredictionService = require('../services/cyclePrediction.service');

const dailyTipJob = {
    
    async execute() {
        console.log(' Envoi des astuces du jour...');
        
        try {
            // Récupérer les utilisatrices actives
            const [users] = await pool.execute(
                `SELECT id FROM users 
                 WHERE notification_enabled = TRUE AND deleted_at IS NULL`
            );
            
            console.log(`    ${users.length} utilisatrices`);
            
            let sentCount = 0;
            
            for (const user of users) {
                try {
                    // Déterminer la phase du cycle
                    const predictions = await CyclePredictionService.calculate(user.id);
                    const phase = predictions?.current_phase || 'ALL';
                    
                    // Récupérer une astuce adaptée à la phase
                    const [tips] = await pool.execute(
                        `SELECT content_fr FROM daily_tips 
                         WHERE is_active = TRUE 
                         AND (cycle_phase = ? OR cycle_phase = 'ALL')
                         ORDER BY RAND() LIMIT 1`,
                        [phase]
                    );
                    
                    if (tips.length > 0) {
                        await NotificationService.sendDailyTip(user.id, tips[0].content_fr);
                        sentCount++;
                    }
                    
                } catch (error) {
                    console.error(`    Erreur astuce user ${user.id}:`, error.message);
                }
            }
            
            console.log(` Astuces envoyées : ${sentCount}`);
            
            return { success: true, sent: sentCount };
            
        } catch (error) {
            console.error(' Erreur job astuces:', error.message);
            return { success: false, error: error.message };
        }
    }
};

module.exports = dailyTipJob;