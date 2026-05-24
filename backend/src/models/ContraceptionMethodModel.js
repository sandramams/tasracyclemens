const pool = require('../config/database');
class ContraceptionMethodModel {
    async findAll() { const [r]=await pool.execute('SELECT * FROM contraception_methods ORDER BY name'); return r; }
    async findById(id) { const [r]=await pool.execute('SELECT * FROM contraception_methods WHERE id=?',[id]); return r[0]||null; }
    async findByType(type) { const [r]=await pool.execute('SELECT * FROM contraception_methods WHERE type=?',[type]); return r; }
}
module.exports = new ContraceptionMethodModel();
