const pool = require('../config/database');
class UserAchievementModel {
    async findByUser(userId) { const [r]=await pool.execute('SELECT * FROM user_achievements WHERE user_id=? ORDER BY achieved_at DESC',[userId]); return r; }
    async unlock(userId, type) { const [e]=await pool.execute('SELECT id FROM user_achievements WHERE user_id=? AND achievement_type=?',[userId,type]); if(e.length) return null; await pool.execute('INSERT INTO user_achievements (id,user_id,achievement_type) VALUES (UUID(),?,?)',[userId,type]); return {userId,achievement_type:type}; }
    async hasAchievement(userId, type) { const [r]=await pool.execute('SELECT id FROM user_achievements WHERE user_id=? AND achievement_type=?',[userId,type]); return r.length>0; }
    async countByUser(userId) { const [r]=await pool.execute('SELECT COUNT(*) as count FROM user_achievements WHERE user_id=?',[userId]); return r[0].count; }
}
module.exports = new UserAchievementModel();
