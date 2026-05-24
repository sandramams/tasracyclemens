const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');
class UserContraceptionModel {
    async findActive(userId) { const [r]=await pool.execute('SELECT uc.*,cm.name,cm.type FROM user_contraception uc JOIN contraception_methods cm ON uc.method_id=cm.id WHERE uc.user_id=? AND uc.is_active=TRUE',[userId]); return r[0]||null; }
    async create(userId, methodId, startDate, reminderTime) { const id=uuidv4(); await pool.execute('INSERT INTO user_contraception (id,user_id,method_id,start_date,reminder_time) VALUES (?,?,?,?,?)',[id,userId,methodId,startDate,reminderTime||null]); return this.findActive(userId); }
    async deactivate(userId) { await pool.execute('UPDATE user_contraception SET is_active=FALSE,end_date=CURDATE() WHERE user_id=? AND is_active=TRUE',[userId]); }
}
module.exports = new UserContraceptionModel();
