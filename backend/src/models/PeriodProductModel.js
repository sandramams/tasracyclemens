const pool = require('../config/database');
class PeriodProductModel {
    async findAll() { const [r]=await pool.execute('SELECT * FROM period_products ORDER BY type,absorbency_level'); return r; }
    async findByType(type) { const [r]=await pool.execute('SELECT * FROM period_products WHERE type=? ORDER BY absorbency_level',[type]); return r; }
    async findById(id) { const [r]=await pool.execute('SELECT * FROM period_products WHERE id=?',[id]); return r[0]||null; }
}
module.exports = new PeriodProductModel();
