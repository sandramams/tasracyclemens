const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');
class AchievementModel {
    async getUserAchievements(uid) { const [r] = await pool.execute('SELECT * FROM user_achievements WHERE user_id=? ORDER BY achieved_at DESC', [uid]); return r; }
    async unlock(uid, type) { const [exists] = await pool.execute('SELECT id FROM user_achievements WHERE user_id=? AND achievement_type=?', [uid, type]); if (exists.length) return null; await pool.execute('INSERT INTO user_achievements (id,user_id,achievement_type) VALUES (?,?,?)', [uuidv4(), uid, type]); return { userId: uid, type }; }
    async hasAchievement(uid, type) { const [r] = await pool.execute('SELECT id FROM user_achievements WHERE user_id=? AND achievement_type=?', [uid, type]); return r.length > 0; }
}
module.exports = new AchievementModel();
