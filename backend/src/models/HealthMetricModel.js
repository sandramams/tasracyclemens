const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');
class HealthMetricModel {
    async findByUser(userId, limit=30) { const [r]=await pool.execute('SELECT * FROM health_metrics WHERE user_id=? ORDER BY metric_date DESC LIMIT ?',[userId,String(limit)]); return r; }
    async createOrUpdate(userId, date, data) { const [e]=await pool.execute('SELECT id FROM health_metrics WHERE user_id=? AND metric_date=?',[userId,date]); if(e.length) { await pool.execute('UPDATE health_metrics SET blood_pressure_systolic=?,blood_pressure_diastolic=?,heart_rate=?,steps_count=?,calories_burned=?,notes=? WHERE id=?',[data.systolic||null,data.diastolic||null,data.heart_rate||null,data.steps||null,data.calories||null,data.notes||null,e[0].id]); } else { await pool.execute('INSERT INTO health_metrics (id,user_id,metric_date,blood_pressure_systolic,blood_pressure_diastolic,heart_rate,steps_count,calories_burned,notes) VALUES (?,?,?,?,?,?,?,?,?)',[uuidv4(),userId,date,data.systolic||null,data.diastolic||null,data.heart_rate||null,data.steps||null,data.calories||null,data.notes||null]); } }
}
module.exports = new HealthMetricModel();
