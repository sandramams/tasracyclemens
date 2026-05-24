/**
 * MODÈLE LOG SYMPTOM - Table daily_symptoms
 * Gère les symptômes enregistrés dans le journal quotidien
 */
const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class LogSymptomModel {
    async findById(id) {
        const [rows] = await pool.execute(
            `SELECT ds.*, s.name as symptom_name, s.category, s.icon_name
             FROM daily_symptoms ds
             JOIN symptoms s ON ds.symptom_id = s.id
             WHERE ds.id = ?`, [id]
        );
        return rows[0] || null;
    }

    async findByDailyLog(logId) {
        const [rows] = await pool.execute(
            `SELECT ds.*, s.name as symptom_name, s.category, s.icon_name
             FROM daily_symptoms ds
             JOIN symptoms s ON ds.symptom_id = s.id
             WHERE ds.daily_log_id = ?
             ORDER BY ds.created_at`, [logId]
        );
        return rows;
    }

    async add(dailyLogId, symptomId, intensity = 'MODERATE', notes = null, timeOfDay = null) {
        const id = uuidv4();
        await pool.execute(
            'INSERT INTO daily_symptoms (id, daily_log_id, symptom_id, intensity, notes, time_of_day) VALUES (?, ?, ?, ?, ?, ?)',
            [id, dailyLogId, symptomId, intensity, notes, timeOfDay]
        );
        return this.findById(id);
    }

    async update(id, data) {
        const fields = ['intensity', 'notes', 'time_of_day'];
        const sets = [], vals = [];
        for (const [k, v] of Object.entries(data)) {
            if (fields.includes(k) && v !== undefined) {
                sets.push(`${k} = ?`);
                vals.push(v);
            }
        }
        if (!sets.length) return this.findById(id);
        vals.push(id);
        await pool.execute(`UPDATE daily_symptoms SET ${sets.join(', ')} WHERE id = ?`, vals);
        return this.findById(id);
    }

    async remove(id) {
        await pool.execute('DELETE FROM daily_symptoms WHERE id = ?', [id]);
    }

    async clearByLog(dailyLogId) {
        await pool.execute('DELETE FROM daily_symptoms WHERE daily_log_id = ?', [dailyLogId]);
    }

    async getFrequentSymptoms(userId, limit = 10) {
        const [rows] = await pool.execute(
            `SELECT s.id, s.name, s.category, COUNT(*) as count
             FROM daily_symptoms ds
             JOIN symptoms s ON ds.symptom_id = s.id
             JOIN daily_logs dl ON ds.daily_log_id = dl.id
             WHERE dl.user_id = ?
             GROUP BY s.id, s.name, s.category
             ORDER BY count DESC LIMIT ?`,
            [userId, String(limit)]
        );
        return rows;
    }

    async getSymptomsByPhase(userId, phaseStart, phaseEnd) {
        const [rows] = await pool.execute(
            `SELECT s.name, s.category, COUNT(*) as count
             FROM daily_symptoms ds
             JOIN symptoms s ON ds.symptom_id = s.id
             JOIN daily_logs dl ON ds.daily_log_id = dl.id
             WHERE dl.user_id = ? AND dl.log_date BETWEEN ? AND ?
             GROUP BY s.id, s.name, s.category
             ORDER BY count DESC`,
            [userId, phaseStart, phaseEnd]
        );
        return rows;
    }
}

module.exports = new LogSymptomModel();