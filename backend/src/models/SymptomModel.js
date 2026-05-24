/**
 * MODÈLE SYMPTOM - Table symptoms
 * Gère la liste des symptômes disponibles
 */
const pool = require('../config/database');

class SymptomModel {
    async findAll() {
        const [rows] = await pool.execute(
            'SELECT * FROM symptoms WHERE is_active = TRUE ORDER BY sort_order ASC'
        );
        return rows;
    }

    async findById(id) {
        const [rows] = await pool.execute('SELECT * FROM symptoms WHERE id = ?', [id]);
        return rows[0] || null;
    }

    async findByCategory(category) {
        const [rows] = await pool.execute(
            'SELECT * FROM symptoms WHERE category = ? AND is_active = TRUE ORDER BY sort_order ASC',
            [category]
        );
        return rows;
    }

    async findCommon() {
        const [rows] = await pool.execute(
            'SELECT * FROM symptoms WHERE is_common = TRUE AND is_active = TRUE ORDER BY sort_order ASC'
        );
        return rows;
    }

    async getCategories() {
        const [rows] = await pool.execute(
            'SELECT DISTINCT category FROM symptoms WHERE is_active = TRUE ORDER BY category'
        );
        return rows.map(r => r.category);
    }

    async getCategoryCounts() {
        const [rows] = await pool.execute(
            'SELECT category, COUNT(*) as count FROM symptoms WHERE is_active = TRUE GROUP BY category ORDER BY category'
        );
        return rows;
    }

    async create(data) {
        const { v4: uuidv4 } = require('uuid');
        const id = uuidv4();
        await pool.execute(
            'INSERT INTO symptoms (id, name, category, icon_name, description, is_common, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [id, data.name, data.category, data.icon_name || null, data.description || null, data.is_common || false, data.sort_order || 0]
        );
        return this.findById(id);
    }

    async update(id, data) {
        const fields = ['name', 'category', 'icon_name', 'description', 'is_common', 'is_active', 'sort_order'];
        const sets = [], vals = [];
        for (const [k, v] of Object.entries(data)) {
            if (fields.includes(k) && v !== undefined) {
                sets.push(`${k} = ?`);
                vals.push(v);
            }
        }
        if (!sets.length) return this.findById(id);
        vals.push(id);
        await pool.execute(`UPDATE symptoms SET ${sets.join(', ')} WHERE id = ?`, vals);
        return this.findById(id);
    }

    async delete(id) {
        await pool.execute('UPDATE symptoms SET is_active = FALSE WHERE id = ?', [id]);
    }
}

module.exports = new SymptomModel();