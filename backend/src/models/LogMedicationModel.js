const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');
class LogMedicationModel {
    async add(dailyLogId, medicationId, dosage, notes) { const id=uuidv4(); await pool.execute('INSERT INTO log_medications (id,daily_log_id,medication_id,dosage_taken,notes) VALUES (?,?,?,?,?)',[id,dailyLogId,medicationId,dosage||null,notes||null]); return id; }
    async findByLog(logId) { const [r]=await pool.execute('SELECT lm.*,m.name FROM log_medications lm JOIN medications m ON lm.medication_id=m.id WHERE lm.daily_log_id=?',[logId]); return r; }
    async clearByLog(logId) { await pool.execute('DELETE FROM log_medications WHERE daily_log_id=?',[logId]); }
}
module.exports = new LogMedicationModel();
