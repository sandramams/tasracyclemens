/**
 * JOB DE VÉRIFICATION DES ACHIEVEMENTS
 * 
 * Exécution : Tous les dimanches à 12h00
 * 
 * RÔLE : Vérifier si des utilisatrices ont débloqué de nouveaux badges
 */

const pool = require('../config/database');
const AchievementService = require('../services/achievement.service');
const NotificationService = require('../services/notification.service');

const achievementJob = {
    
    async execute() {
        console.log('🏆 Vérification des achievements...');
        
        try {
            const [users] = await pool.execute(
                'SELECT id, name FROM users WHERE deleted_at IS NULL'
            );
            
            console.log(`   👥 ${users.length} utilisatrices à vérifier`);
            
            let totalUnlocked = 0;
            
            for (const user of users) {
                try {
                    const unlocked = await AchievementService.checkAndUnlock(user.id);
                    
                    if (unlocked.length > 0) {
                        console.log(`   🎉 ${user.name}: ${unlocked.length} nouveau(x) badge(s) !`);
                        
                        // Notifier pour chaque badge
                        for (const achievement of unlocked) {
                            await NotificationService.sendAchievementNotification(
                                user.id, 
                                achievement
                            );
                        }
                        
                        totalUnlocked += unlocked.length;
                    }
                    
                } catch (error) {
                    console.error(`    Erreur pour ${user.name}:`, error.message);
                }
            }
            
            console.log(` Badges débloqués cette semaine : ${totalUnlocked}`);
            
            return { success: true, totalUnlocked };
            
        } catch (error) {
            console.error(' Erreur job achievements:', error.message);
            return { success: false, error: error.message };
        }
    }
};

module.exports = achievementJob;