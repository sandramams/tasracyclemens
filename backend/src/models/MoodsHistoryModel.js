const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');
class MoodsHistoryModel {
    async findByUser(userId, limit=30) { const [r]=await pool.execute('SELECT * FROM moods_history WHERE user_id=? ORDER BY mood_date DESC, mood_time DESC LIMIT ?',[userId,String(limit)]); return r; }
    async add(userId, data) { await pool.execute('INSERT INTO moods_history (id,user_id,mood_date,mood_time,mood_level,mood_type,trigger_factor,notes) VALUES (?,?,?,?,?,?,?,?)',[uuidv4(),userId,data.mood_date,data.mood_time||null,data.mood_level||null,data.mood_type,data.trigger_factor||null,data.notes||null]); }
    async getMoodTrend(userId, days=30) { const [r]=await pool.execute('SELECT mood_date,AVG(mood_level) as avg_mood,COUNT(*) as entries FROM moods_history WHERE user_id=? AND mood_date>=DATE_SUB(CURDATE(),INTERVAL ? DAY) GROUP BY mood_date ORDER BY mood_date',[userId,days]); return r; }
}
module.exports = new MoodsHistoryModel();
