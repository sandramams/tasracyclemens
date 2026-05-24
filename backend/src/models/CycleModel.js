const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class CycleModel {
    
    async findById(id) {
        const [rows] = await pool.execute('SELECT * FROM cycles WHERE id = ?', [id]);
        return rows[0] || null;
    }

    async findByUserId(userId, limit = 12) {
        const [rows] = await pool.execute(
            'SELECT * FROM cycles WHERE user_id = ? ORDER BY start_date DESC LIMIT ?',
            [userId, String(limit)]
        );
        return rows;
    }

    async findCurrent(userId) {
        const [rows] = await pool.execute(
            "SELECT * FROM cycles WHERE user_id = ? AND status = 'IN_PROGRESS' ORDER BY start_date DESC LIMIT 1",
            [userId]
        );
        return rows[0] || null;
    }

    async create(userId, data) {
        const id = uuidv4();
        const { start_date, end_date, notes } = data;
        const status = end_date ? 'COMPLETED' : 'IN_PROGRESS';
        
        await pool.execute(
            'INSERT INTO cycles (id, user_id, start_date, end_date, status, notes) VALUES (?, ?, ?, ?, ?, ?)',
            [id, userId, start_date, end_date || null, status, notes || null]
        );

        // Calculer la durée des règles si end_date fourni
        if (end_date) {
            const periodLength = Math.ceil((new Date(end_date) - new Date(start_date)) / (1000 * 60 * 60 * 24)) + 1;
            await pool.execute('UPDATE cycles SET period_length = ? WHERE id = ?', [periodLength, id]);
        }

        // Calculer la durée du cycle par rapport au précédent
        const [prevCycle] = await pool.execute(
            "SELECT start_date FROM cycles WHERE user_id = ? AND id != ? AND status = 'COMPLETED' ORDER BY start_date DESC LIMIT 1",
            [userId, id]
        );
        
        if (prevCycle.length > 0 && end_date) {
            const cycleLength = Math.ceil((new Date(start_date) - new Date(prevCycle[0].start_date)) / (1000 * 60 * 60 * 24));
            await pool.execute('UPDATE cycles SET cycle_length = ? WHERE id = ?', [cycleLength, id]);
        }

        // Clôturer l'ancien cycle en cours si nouveau cycle
        if (!end_date) {
            await pool.execute(
                "UPDATE cycles SET status = 'COMPLETED', end_date = DATE_SUB(?, INTERVAL 1 DAY) WHERE user_id = ? AND status = 'IN_PROGRESS' AND id != ?",
                [start_date, userId, id]
            );
        }

        return this.findById(id);
    }

    async update(id, data) {
        const fields = ['start_date', 'end_date', 'cycle_length', 'period_length', 'status', 'notes'];
        const sets = [], vals = [];
        for (const [k, v] of Object.entries(data)) {
            if (fields.includes(k) && v !== undefined) {
                sets.push(`${k} = ?`);
                vals.push(v);
            }
        }
        if (!sets.length) return this.findById(id);
        vals.push(id);
        await pool.execute(`UPDATE cycles SET ${sets.join(', ')} WHERE id = ?`, vals);
        return this.findById(id);
    }

    async delete(id) {
        await pool.execute('DELETE FROM cycles WHERE id = ?', [id]);
    }

    async getStats(userId) {
        const [rows] = await pool.execute(
            `SELECT 
                COUNT(*) as total_cycles,
                ROUND(AVG(cycle_length), 1) as avg_cycle_length,
                ROUND(AVG(period_length), 1) as avg_period_length,
                MIN(cycle_length) as min_cycle_length,
                MAX(cycle_length) as max_cycle_length,
                SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) as completed_cycles
             FROM cycles WHERE user_id = ? AND cycle_length IS NOT NULL`,
            [userId]
        );
        return rows[0];
    }
}

module.exports = new CycleModel();
