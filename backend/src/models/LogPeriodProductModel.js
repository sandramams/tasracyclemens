const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');
class LogPeriodProductModel {
    async findByLog(logId) { const [r]=await pool.execute('SELECT lp.*,pp.name,pp.type,pp.icon FROM log_period_products lp JOIN period_products pp ON lp.product_id=pp.id WHERE lp.daily_log_id=?',[logId]); return r; }
    async add(logId, productId, quantity=1) { await pool.execute('INSERT INTO log_period_products (id,daily_log_id,product_id,quantity) VALUES (?,?,?,?)',[uuidv4(),logId,productId,quantity]); }
    async clearByLog(logId) { await pool.execute('DELETE FROM log_period_products WHERE daily_log_id=?',[logId]); }
}
module.exports = new LogPeriodProductModel();
