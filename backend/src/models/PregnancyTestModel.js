const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');
class PregnancyTestModel {
    async findByUser(userId) { const [r]=await pool.execute('SELECT * FROM pregnancy_tests WHERE user_id=? ORDER BY test_date DESC',[userId]); return r; }
    async create(userId, testDate, result, notes) { const id=uuidv4(); await pool.execute('INSERT INTO pregnancy_tests (id,user_id,test_date,result,notes) VALUES (?,?,?,?,?)',[id,userId,testDate,result,notes||null]); return {id,test_date:testDate,result}; }
}
module.exports = new PregnancyTestModel();
