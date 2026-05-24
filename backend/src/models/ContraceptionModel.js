const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');
class ContraceptionModel {
    async findAllMethods() { const [r] = await pool.execute('SELECT * FROM contraception_methods'); return r; }
    async getUserMethod(uid) { const [r] = await pool.execute('SELECT uc.*, cm.name, cm.type FROM user_contraception uc JOIN contraception_methods cm ON uc.method_id=cm.id WHERE uc.user_id=? AND uc.is_active=TRUE ORDER BY uc.start_date DESC LIMIT 1', [uid]); return r[0] || null; }
    async setMethod(uid, methodId, { start_date, reminder_time }) { await pool.execute('INSERT INTO user_contraception (id,user_id,method_id,start_date,reminder_time) VALUES (?,?,?,?,?)', [uuidv4(), uid, methodId, start_date, reminder_time || null]); return this.getUserMethod(uid); }
    async deactivate(uid) { await pool.execute('UPDATE user_contraception SET is_active=FALSE, end_date=CURDATE() WHERE user_id=? AND is_active=TRUE', [uid]); }
}
module.exports = new ContraceptionModel();
