const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class DailyLogModel {
    
    async findById(id) {
        const [rows] = await pool.execute('SELECT * FROM daily_logs WHERE id = ?', [id]);
        return rows[0] || null;
    }

    async findByUserAndDate(userId, date) {
        const [rows] = await pool.execute(
            'SELECT * FROM daily_logs WHERE user_id = ? AND log_date = ?',
            [userId, date]
        );
        return rows[0] || null;
    }

    async create(userId, data) {
        const id = uuidv4();
        const { log_date, cycle_id, period_flow, weight, temperature, 
                sleep_quality, sleep_hours, sexual_activity, pill_taken,
                medication_notes, ovulation_test, pregnancy_test, notes } = data;
        
        await pool.execute(
            `INSERT INTO daily_logs (id, user_id, cycle_id, log_date, period_flow, weight, 
             temperature, sleep_quality, sleep_hours, sexual_activity, pill_taken,
             medication_notes, ovulation_test, pregnancy_test, notes)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [id, userId, cycle_id || null, log_date, period_flow || 'NONE', weight || null,
             temperature || null, sleep_quality || null, sleep_hours || null,
             sexual_activity || null, pill_taken || false, medication_notes || null,
             ovulation_test || null, pregnancy_test || null, notes || null]
        );
        return this.findById(id);
    }

    async update(id, data) {
        const fields = ['period_flow', 'weight', 'temperature', 'sleep_quality',
                        'sleep_hours', 'sexual_activity', 'pill_taken', 'medication_notes',
                        'ovulation_test', 'pregnancy_test', 'notes', 'cycle_id'];
        const sets = [], vals = [];
        for (const [k, v] of Object.entries(data)) {
            if (fields.includes(k) && v !== undefined) {
                sets.push(`${k} = ?`);
                vals.push(v);
            }
        }
        if (!sets.length) return this.findById(id);
        vals.push(id);
        await pool.execute(`UPDATE daily_logs SET ${sets.join(', ')} WHERE id = ?`, vals);
        return this.findById(id);
    }

    async createOrUpdate(userId, data) {
        const date = data.log_date || new Date().toISOString().split('T')[0];
        const existing = await this.findByUserAndDate(userId, date);
        if (existing) return this.update(existing.id, { ...data, log_date: date });
        return this.create(userId, { ...data, log_date: date });
    }

    async delete(id) {
        await pool.execute('DELETE FROM daily_logs WHERE id = ?', [id]);
    }

    // MÉTHODE MANQUANTE - CORRIGÉE
    async findWithSymptoms(logId) {
        const [log] = await pool.execute('SELECT * FROM daily_logs WHERE id = ?', [logId]);
        if (log.length === 0) return null;
        
        const [symptoms] = await pool.execute(
            `SELECT s.id, s.name, s.category, s.icon_name, ds.intensity, ds.notes as symptom_notes
             FROM daily_symptoms ds
             JOIN symptoms s ON ds.symptom_id = s.id
             WHERE ds.daily_log_id = ?`,
            [logId]
        );
        
        return { ...log[0], symptoms };
    }

    async addSymptom(dailyLogId, symptomId, intensity = 'MODERATE') {
        const id = uuidv4();
        await pool.execute(
            'INSERT INTO daily_symptoms (id, daily_log_id, symptom_id, intensity) VALUES (?, ?, ?, ?)',
            [id, dailyLogId, symptomId, intensity]
        );
    }

    async clearSymptoms(dailyLogId) {
        await pool.execute('DELETE FROM daily_symptoms WHERE daily_log_id = ?', [dailyLogId]);
    }

    async getLastPeriodDate(userId) {
        const [rows] = await pool.execute(
            "SELECT MAX(log_date) as last_date FROM daily_logs WHERE user_id = ? AND period_flow IN ('LIGHT','MEDIUM','HEAVY')",
            [userId]
        );
        return rows[0]?.last_date || null;
    }

    async getStreak(userId) {
        const [rows] = await pool.execute(
            'SELECT DISTINCT log_date FROM daily_logs WHERE user_id = ? ORDER BY log_date DESC LIMIT 100',
            [userId]
        );
        if (!rows.length) return 0;
        let streak = 1;
        for (let i = 0; i < rows.length - 1; i++) {
            const diff = Math.ceil((new Date(rows[i].log_date) - new Date(rows[i+1].log_date)) / 86400000);
            if (diff === 1) streak++; else break;
        }
        return streak;
    }
}

module.exports = new DailyLogModel();
