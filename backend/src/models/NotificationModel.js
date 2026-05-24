const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');
class NotificationModel {
    async findByUser(userId, limit=20) { const [r]=await pool.execute('SELECT * FROM notification_logs WHERE user_id=? ORDER BY sent_at DESC LIMIT ?',[userId,String(limit)]); return r; }
    async findUnread(userId) { const [r]=await pool.execute('SELECT * FROM notification_logs WHERE user_id=? AND read_at IS NULL ORDER BY sent_at DESC',[userId]); return r; }
    async markAsRead(id, userId) { await pool.execute('UPDATE notification_logs SET read_at=NOW() WHERE id=? AND user_id=?',[id,userId]); }
    async markAllAsRead(userId) { await pool.execute('UPDATE notification_logs SET read_at=NOW() WHERE user_id=? AND read_at IS NULL',[userId]); }
    async create(userId, type, title, message) { const id=uuidv4(); await pool.execute('INSERT INTO notification_logs (id,user_id,type,title,message) VALUES (?,?,?,?,?)',[id,userId,type,title,message]); return id; }
    async countUnread(userId) { const [r]=await pool.execute('SELECT COUNT(*) as count FROM notification_logs WHERE user_id=? AND read_at IS NULL',[userId]); return r[0].count; }
}
module.exports = new NotificationModel();
