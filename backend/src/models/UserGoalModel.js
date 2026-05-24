const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');
class UserGoalModel {
    async findByUser(userId) { const [r]=await pool.execute('SELECT * FROM user_goals WHERE user_id=? ORDER BY created_at DESC',[userId]); return r; }
    async create(userId, data) { const id=uuidv4(); await pool.execute('INSERT INTO user_goals (id,user_id,goal_type,target_value,start_date,target_date,notes) VALUES (?,?,?,?,?,?,?)',[id,userId,data.goal_type,data.target_value||null,data.start_date||new Date().toISOString().split('T')[0],data.target_date||null,data.notes||null]); return {id,...data}; }
    async update(id, data) { const fields=['target_value','current_value','is_achieved','notes']; const sets=[],vals=[]; for(const [k,v] of Object.entries(data)) { if(fields.includes(k)&&v!==undefined) { sets.push(`${k}=?`); vals.push(v); } } if(!sets.length) return null; vals.push(id); await pool.execute(`UPDATE user_goals SET ${sets.join(',')} WHERE id=?`,vals); }
}
module.exports = new UserGoalModel();
