const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class NoteModel {
    async findByUser(userId) {
        const [r] = await pool.execute(
            'SELECT * FROM personal_notes WHERE user_id=? ORDER BY created_at DESC', [userId]
        );
        return r;
    }
    async create(userId, title, content, tags) {
        const id = uuidv4();
        await pool.execute(
            'INSERT INTO personal_notes (id,user_id,title,content,tags) VALUES (?,?,?,?,?)',
            [id, userId, title, content, tags||null]
        );
        return { id, title, content, tags };
    }
    async update(id, data) {
        const fields = ['title', 'content', 'tags'];
        const sets = [], vals = [];
        for (const [k, v] of Object.entries(data)) {
            if (fields.includes(k)) { sets.push(`${k}=?`); vals.push(v); }
        }
        if (sets.length) { vals.push(id); await pool.execute(`UPDATE personal_notes SET ${sets.join(',')} WHERE id=?`, vals); }
    }
    async delete(id) { await pool.execute('DELETE FROM personal_notes WHERE id=?', [id]); }
}
module.exports = new NoteModel();
