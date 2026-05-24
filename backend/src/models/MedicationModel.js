const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');
class MedicationModel {
    async findAll() { const [r]=await pool.execute('SELECT * FROM medications WHERE is_active=TRUE ORDER BY name'); return r; }
    async findById(id) { const [r]=await pool.execute('SELECT * FROM medications WHERE id=?',[id]); return r[0]||null; }
    async findByType(type) { const [r]=await pool.execute('SELECT * FROM medications WHERE type=? AND is_active=TRUE',[type]); return r; }
    async create(data) { const id=uuidv4(); await pool.execute('INSERT INTO medications (id,name,name_fr,type,description,dosage_info) VALUES (?,?,?,?,?,?)',[id,data.name,data.name_fr||null,data.type,data.description||null,data.dosage_info||null]); return this.findById(id); }
}
module.exports = new MedicationModel();
