const pool = require('../config/database');
class DailyTipModel {
    async findAll() { const [r]=await pool.execute('SELECT * FROM daily_tips WHERE is_active=TRUE'); return r; }
    async findByPhase(phase) { const [r]=await pool.execute("SELECT * FROM daily_tips WHERE is_active=TRUE AND (cycle_phase=? OR cycle_phase='ALL') ORDER BY RAND() LIMIT 1",[phase]); return r[0]||null; }
    async getRandom() { const [r]=await pool.execute('SELECT * FROM daily_tips WHERE is_active=TRUE ORDER BY RAND() LIMIT 1'); return r[0]||null; }
}
module.exports = new DailyTipModel();
