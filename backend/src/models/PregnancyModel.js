const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');
class PregnancyModel {
    async getTests(uid) { const [r] = await pool.execute('SELECT * FROM pregnancy_tests WHERE user_id=? ORDER BY test_date DESC', [uid]); return r; }
    async addTest(uid, { test_date, result, notes }) { await pool.execute('INSERT INTO pregnancy_tests (id,user_id,test_date,result,notes) VALUES (?,?,?,?,?)', [uuidv4(), uid, test_date, result, notes || null]); }
    async getCurrentPregnancy(uid) { const [r] = await pool.execute("SELECT * FROM pregnancy_logs WHERE user_id=? AND status='ongoing' ORDER BY pregnancy_start_date DESC LIMIT 1", [uid]); return r[0] || null; }
    async startPregnancy(uid, { pregnancy_start_date, due_date }) { await pool.execute('INSERT INTO pregnancy_logs (id,user_id,pregnancy_start_date,due_date,status,current_week) VALUES (?,?,?,?,?,?)', [uuidv4(), uid, pregnancy_start_date, due_date || null, 'ongoing', 1]); }
}
module.exports = new PregnancyModel();
