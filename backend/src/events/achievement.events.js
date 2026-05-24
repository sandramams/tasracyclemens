/**
 * ÉVÉNEMENTS DE BADGES/ACHIEVEMENTS
 * 
 * Événements émis :
 * - achievement.unlocked  : Badge débloqué
 * - achievement.progress  : Progression vers un badge
 * - streak.updated        : Série de jours mise à jour
 */

const eventBus = require('./eventBus');

class AchievementEvents {
    
    /**
     * Badge débloqué
     */
    static achievementUnlocked(userId, achievement) {
        eventBus.emit('achievement.unlocked', {
            userId,
            achievementId: achievement.id,
            achievementName: achievement.name,
            icon: achievement.icon,
            timestamp: new Date().toISOString()
        });
    }
    
    /**
     * Progression vers un badge
     */
    static achievementProgress(userId, achievementId, current, target) {
        eventBus.emit('achievement.progress', {
            userId,
            achievementId,
            current,
            target,
            percentage: Math.round((current / target) * 100),
            timestamp: new Date().toISOString()
        });
    }
    
    /**
     * Série de jours consécutifs mise à jour
     */
    static streakUpdated(userId, streak) {
        eventBus.emit('streak.updated', {
            userId,
            streak,
            timestamp: new Date().toISOString()
        });
        
        // Vérifier les milestones
        if (streak === 7 || streak === 30 || streak === 100) {
            eventBus.emit('streak.milestone', {
                userId,
                streak,
                timestamp: new Date().toISOString()
            });
        }
    }
    
    /**
     * Premier log créé
     */
    static firstLogCreated(userId) {
        eventBus.emit('achievement.first_log', {
            userId,
            timestamp: new Date().toISOString()
        });
    }
}

module.exports = AchievementEvents;