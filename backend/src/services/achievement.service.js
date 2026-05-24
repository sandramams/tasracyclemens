/**
 * SERVICE DE BADGES ET RÉCOMPENSES
 * 
 * RÔLE : Système de gamification pour encourager l'utilisation
 * 
 * Badges disponibles :
 * - STREAK_7    : 7 jours consécutifs de saisie
 * - STREAK_30   : 30 jours consécutifs
 * - STREAK_100  : 100 jours consécutifs
 * - FIRST_LOG   : Premier journal créé
 * - PERFECT_CYCLE : Cycle de 28 jours parfait
 * - SYMPTOM_EXPERT : 10 symptômes différents loggés
 * - ARTICLE_READ : 5 articles lus
 */

const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class AchievementService {
    
    // Définition des badges
    ACHIEVEMENTS = {
        FIRST_LOG: {
            id: 'FIRST_LOG',
            name: 'Premier pas 🌱',
            description: 'Créez votre premier journal quotidien',
            icon: '🌱'
        },
        STREAK_7: {
            id: 'STREAK_7',
            name: 'Régularité 💪',
            description: '7 jours consécutifs de suivi',
            icon: '💪'
        },
        STREAK_30: {
            id: 'STREAK_30',
            name: 'Détermination 🔥',
            description: '30 jours consécutifs de suivi',
            icon: '🔥'
        },
        STREAK_100: {
            id: 'STREAK_100',
            name: 'Légende 👑',
            description: '100 jours consécutifs de suivi',
            icon: '👑'
        },
        PERFECT_CYCLE: {
            id: 'PERFECT_CYCLE',
            name: 'Cycle parfait ⭐',
            description: 'Un cycle de 28 jours',
            icon: '⭐'
        },
        SYMPTOM_EXPERT: {
            id: 'SYMPTOM_EXPERT',
            name: 'Experte symptômes 🧠',
            description: '10 symptômes différents enregistrés',
            icon: '🧠'
        },
        ARTICLE_READER: {
            id: 'ARTICLE_READER',
            name: 'Lectrice assidue 📚',
            description: '5 articles éducatifs lus',
            icon: '📚'
        }
    };
    
    /**
     * Vérifier et débloquer les badges
     */
    async checkAndUnlock(userId) {
        const unlocked = [];
        
        // Vérifier chaque condition
        const checks = [
            this.checkFirstLog(userId),
            this.checkStreak(userId, 7),
            this.checkStreak(userId, 30),
            this.checkStreak(userId, 100),
            this.checkPerfectCycle(userId),
            this.checkSymptomExpert(userId),
            this.checkArticleReader(userId)
        ];
        
        const results = await Promise.all(checks);
        
        for (const result of results) {
            if (result.earned) {
                await this.unlockAchievement(userId, result.achievementId);
                unlocked.push(this.ACHIEVEMENTS[result.achievementId]);
            }
        }
        
        return unlocked;
    }
    
    async checkFirstLog(userId) {
        const [rows] = await pool.execute(
            'SELECT COUNT(*) as count FROM daily_logs WHERE user_id = ?',
            [userId]
        );
        return {
            earned: rows[0].count >= 1,
            achievementId: 'FIRST_LOG'
        };
    }
    
    async checkStreak(userId, days) {
        const [rows] = await pool.execute(
            `SELECT COUNT(DISTINCT log_date) as streak
             FROM daily_logs 
             WHERE user_id = ? 
             AND log_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY)`,
            [userId, days]
        );
        return {
            earned: rows[0].streak >= days,
            achievementId: `STREAK_${days}`
        };
    }
    
    async checkPerfectCycle(userId) {
        const [rows] = await pool.execute(
            `SELECT COUNT(*) as count FROM cycles 
             WHERE user_id = ? AND cycle_length = 28`,
            [userId]
        );
        return {
            earned: rows[0].count >= 1,
            achievementId: 'PERFECT_CYCLE'
        };
    }
    
    async checkSymptomExpert(userId) {
        const [rows] = await pool.execute(
            `SELECT COUNT(DISTINCT symptom_id) as count 
             FROM daily_symptoms ds 
             JOIN daily_logs dl ON ds.daily_log_id = dl.id 
             WHERE dl.user_id = ?`,
            [userId]
        );
        return {
            earned: rows[0].count >= 10,
            achievementId: 'SYMPTOM_EXPERT'
        };
    }
    
    async checkArticleReader(userId) {
        const [rows] = await pool.execute(
            `SELECT COUNT(*) as count FROM user_article_views WHERE user_id = ?`,
            [userId]
        );
        return {
            earned: rows[0].count >= 5,
            achievementId: 'ARTICLE_READER'
        };
    }
    
    async unlockAchievement(userId, achievementId) {
        // Vérifier si déjà débloqué
        const [existing] = await pool.execute(
            'SELECT id FROM user_achievements WHERE user_id = ? AND achievement_type = ?',
            [userId, achievementId]
        );
        
        if (existing.length > 0) return; // Déjà débloqué
        
        await pool.execute(
            'INSERT INTO user_achievements (id, user_id, achievement_type) VALUES (?, ?, ?)',
            [uuidv4(), userId, achievementId]
        );
    }
    
    async getUserAchievements(userId) {
        const [rows] = await pool.execute(
            'SELECT * FROM user_achievements WHERE user_id = ? ORDER BY achieved_at DESC',
            [userId]
        );
        return rows.map(r => ({
            ...r,
            details: this.ACHIEVEMENTS[r.achievement_type] || null
        }));
    }
}

module.exports = new AchievementService();