const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class UserModel {
    async findById(id) {
        const [rows] = await pool.execute('SELECT * FROM users WHERE id = ? AND deleted_at IS NULL', [id]);
        return rows[0] || null;
    }

    async findByEmail(email) {
        const [rows] = await pool.execute('SELECT * FROM users WHERE email = ? AND deleted_at IS NULL', [email]);
        return rows[0] || null;
    }

    async create({ email, password_hash, name }) {
        const id = uuidv4();
        await pool.execute('INSERT INTO users (id, email, password_hash, name) VALUES (?, ?, ?, ?)', [id, email, password_hash, name]);
        return this.findById(id);
    }

    async updateLastLogin(id) {
        await pool.execute('UPDATE users SET last_login = NOW() WHERE id = ?', [id]);
    }

    async update(id, data) {
        const allowedFields = ['name', 'age', 'objective', 'avg_cycle_length', 'avg_period_length', 'notification_enabled', 'theme', 'language'];
        const updates = [], values = [];
        for (const [k, v] of Object.entries(data)) {
            if (allowedFields.includes(k) && v !== undefined) {
                updates.push(`${k} = ?`);
                values.push(v);
            }
        }
        if (!updates.length) return this.findById(id);
        values.push(id);
        await pool.execute(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, values);
        return this.findById(id);
    }

    // 🔥 Ajouté : Mise à jour du mot de passe
    async updatePassword(id, password_hash) {
        await pool.execute('UPDATE users SET password_hash = ? WHERE id = ?', [password_hash, id]);
    }

    async softDelete(id) {
        await pool.execute('UPDATE users SET deleted_at = NOW() WHERE id = ?', [id]);
    }
}

module.exports = new UserModel();
