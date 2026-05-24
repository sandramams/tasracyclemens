const pool = require('../config/database');
class AppSettingModel {
    async get(userId, key) { const [r]=await pool.execute('SELECT setting_value FROM app_settings WHERE user_id=? AND setting_key=?',[userId,key]); return r[0]?.setting_value||null; }
    async set(userId, key, value) { await pool.execute('INSERT INTO app_settings (id,user_id,setting_key,setting_value) VALUES (UUID(),?,?,?) ON DUPLICATE KEY UPDATE setting_value=?',[userId,key,value,value]); }
    async getAll(userId) { const [r]=await pool.execute('SELECT setting_key,setting_value FROM app_settings WHERE user_id=?',[userId]); return r; }
    async delete(userId, key) { await pool.execute('DELETE FROM app_settings WHERE user_id=? AND setting_key=?',[userId,key]); }
}
module.exports = new AppSettingModel();
