/**
 * LISTENER D'ACHIEVEMENTS
 * 
 * RÔLE : Réagir aux événements pour vérifier les badges
 * 
 * Écoute :
 * - daily_log.created     → Vérifier streak, first_log
 * - cycle.completed       → Vérifier perfect_cycle
 * - symptom.logged        → Vérifier symptom_expert
 * - article.read          → Vérifier article_reader
 */

const eventBus = require('../events/eventBus');
const AchievementService = require('../services/achievement.service');
const AchievementEvents = require('../events/achievement.events');

class AchievementListener {
    
    /**
     * Initialiser tous les écouteurs
     */
    static init() {
        console.log('👂 Initialisation des listeners achievement...');
        
        // Quand un log quotidien est créé
        eventBus.on('daily_log.created', async (data) => {
            try {
                const unlocked = await AchievementService.checkAndUnlock(data.userId);
                
                for (const achievement of unlocked) {
                    AchievementEvents.achievementUnlocked(data.userId, achievement);
                }
            } catch (error) {
                console.error('❌ Erreur achievement daily_log:', error.message);
            }
        });
        
        // Quand un cycle est terminé
        eventBus.on('cycle.completed', async (data) => {
            try {
                // Vérifier le badge "Cycle parfait" (28 jours)
                if (data.cycleLength === 28) {
                    const unlocked = await AchievementService.checkAndUnlock(data.userId);
                    
                    for (const achievement of unlocked) {
                        AchievementEvents.achievementUnlocked(data.userId, achievement);
                    }
                }
            } catch (error) {
                console.error('❌ Erreur achievement cycle:', error.message);
            }
        });
        
        // Quand un streak est mis à jour
        eventBus.on('streak.updated', async (data) => {
            try {
                AchievementEvents.streakUpdated(data.userId, data.streak);
            } catch (error) {
                console.error('❌ Erreur achievement streak:', error.message);
            }
        });
        
        // Quand un milestone de streak est atteint
        eventBus.on('streak.milestone', async (data) => {
            try {
                const unlocked = await AchievementService.checkAndUnlock(data.userId);
                
                for (const achievement of unlocked) {
                    AchievementEvents.achievementUnlocked(data.userId, achievement);
                }
            } catch (error) {
                console.error('❌ Erreur achievement milestone:', error.message);
            }
        });
        
        console.log('✅ Listeners achievement initialisés');
    }
}

module.exports = AchievementListener;