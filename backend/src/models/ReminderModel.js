const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');
class ReminderModel {
    async findByUser(userId) { const [r]=await pool.execute('SELECT * FROM reminders WHERE user_id=? ORDER BY reminder_time',[userId]); return r; }
    async findById(id, userId) { const [r]=await pool.execute('SELECT * FROM reminders WHERE id=? AND user_id=?',[id,userId]); return r[0]||null; }
    async create(userId, data) { const id=uuidv4(); await pool.execute('INSERT INTO reminders (id,user_id,title,type,reminder_time,days_before,recurrence) VALUES (?,?,?,?,?,?,?)',[id,userId,data.title,data.type,data.reminder_time,data.days_before||0,data.recurrence||'once']); return this.findById(id,userId); }
    async update(id, userId, data) { const fields=['title','type','reminder_time','days_before','recurrence','is_active']; const sets=[],vals=[]; for(const [k,v] of Object.entries(data)) { if(fields.includes(k)&&v!==undefined) { sets.push(`${k}=?`); vals.push(v); } } if(!sets.length) return this.findById(id,userId); vals.push(id,userId); await pool.execute(`UPDATE reminders SET ${sets.join(',')} WHERE id=? AND user_id=?`,vals); return this.findById(id,userId); }
    async delete(id, userId) { await pool.execute('DELETE FROM reminders WHERE id=? AND user_id=?',[id,userId]); }
    async getDue(time) { const [r]=await pool.execute('SELECT r.*,u.email,u.name,u.device_token FROM reminders r JOIN users u ON r.user_id=u.id WHERE r.is_active=TRUE AND r.reminder_time=? AND u.notification_enabled=TRUE',[time]); return r; }
}
module.exports = new ReminderModel();
