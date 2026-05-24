const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class ExerciseModel {
    async findByDate(userId, date) {
        const [r] = await pool.execute(
            'SELECT * FROM exercise_logs WHERE user_id=? AND exercise_date=?', [userId, date]
        );
        return r;
    }
    async add(userId, data) {
        await pool.execute(
            'INSERT INTO exercise_logs (id,user_id,exercise_date,type,duration_minutes,intensity,calories_burned,notes) VALUES (?,?,?,?,?,?,?,?)',
            [uuidv4(), userId, data.date, data.type, data.duration, data.intensity, data.calories||null, data.notes||null]
        );
    }
    async getWeeklyStats(userId) {
        const [r] = await pool.execute(
            `SELECT SUM(duration_minutes) as total_minutes, COUNT(*) as sessions 
             FROM exercise_logs WHERE user_id=? AND exercise_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)`,
            [userId]
        );
        return r[0];
    }
}
module.exports = new ExerciseModel();
