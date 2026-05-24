const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class WaterIntakeModel {
    async findByDate(userId, date) {
        const [r] = await pool.execute(
            'SELECT SUM(amount_ml) as total, COUNT(*) as entries FROM water_intake WHERE user_id=? AND intake_date=?',
            [userId, date]
        );
        return r[0] || { total: 0, entries: 0 };
    }
    async add(userId, date, amount) {
        await pool.execute('INSERT INTO water_intake (id,user_id,intake_date,amount_ml) VALUES (?,?,?,?)',
            [uuidv4(), userId, date, amount]);
    }
    async getTodayTotal(userId) {
        return this.findByDate(userId, new Date().toISOString().split('T')[0]);
    }
}
module.exports = new WaterIntakeModel();
