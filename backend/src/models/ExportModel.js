const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');
class ExportModel {
    async getUserExports(uid) { const [r] = await pool.execute('SELECT * FROM data_exports WHERE user_id=? ORDER BY created_at DESC LIMIT 20', [uid]); return r; }
    async create(uid, { format, date_range_start, date_range_end }) { const id = uuidv4(); await pool.execute("INSERT INTO data_exports (id,user_id,format,date_range_start,date_range_end,status) VALUES (?,?,?,?,?,'PENDING')", [id, uid, format, date_range_start || null, date_range_end || null]); return { id, status: 'PENDING' }; }
    async updateStatus(id, status, fileUrl = null) { await pool.execute('UPDATE data_exports SET status=?, file_url=?, completed_at=NOW() WHERE id=?', [status, fileUrl, id]); }
    async findById(id) { const [r] = await pool.execute('SELECT * FROM data_exports WHERE id=?', [id]); return r[0] || null; }
}
module.exports = new ExportModel();
