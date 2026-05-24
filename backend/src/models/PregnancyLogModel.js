const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');
class PregnancyLogModel {
    async findCurrent(userId) { const [r]=await pool.execute("SELECT * FROM pregnancy_logs WHERE user_id=? AND status='ongoing' ORDER BY created_at DESC LIMIT 1",[userId]); return r[0]||null; }
    async create(userId, startDate, dueDate) { const id=uuidv4(); await pool.execute('INSERT INTO pregnancy_logs (id,user_id,pregnancy_start_date,due_date,status) VALUES (?,?,?,?,?)',[id,userId,startDate,dueDate||null,'ongoing']); return this.findCurrent(userId); }
    async updateStatus(id, status) { await pool.execute('UPDATE pregnancy_logs SET status=?,updated_at=NOW() WHERE id=?',[status,id]); }
}
module.exports = new PregnancyLogModel();
