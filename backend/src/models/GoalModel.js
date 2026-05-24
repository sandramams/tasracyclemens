const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');
class GoalModel {
    async findByUserId(uid) { const [r] = await pool.execute('SELECT * FROM user_goals WHERE user_id=? ORDER BY created_at DESC', [uid]); return r; }
    async create(uid, { goal_type, target_value, start_date, target_date }) { const id = uuidv4(); await pool.execute('INSERT INTO user_goals (id,user_id,goal_type,target_value,current_value,start_date,target_date) VALUES (?,?,?,?,0,?,?)', [id, uid, goal_type, target_value, start_date, target_date || null]); return this.findById(id); }
    async findById(id) { const [r] = await pool.execute('SELECT * FROM user_goals WHERE id=?', [id]); return r[0] || null; }
    async updateProgress(id, current_value) { await pool.execute('UPDATE user_goals SET current_value=?, is_achieved=(current_value>=target_value) WHERE id=?', [current_value, id]); }
}
module.exports = new GoalModel();
