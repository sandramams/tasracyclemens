const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class PredictionModel {
    
    async getCurrent(userId) {
        const [rows] = await pool.execute(
            'SELECT * FROM predictions WHERE user_id = ? AND is_active = TRUE ORDER BY calculated_at DESC LIMIT 1',
            [userId]
        );
        return rows[0] || null;
    }

    async deactivateAll(userId) {
        await pool.execute('UPDATE predictions SET is_active = FALSE WHERE user_id = ?', [userId]);
    }

    async create(userId, data) {
        const id = uuidv4();
        const { pps, ppe, pod, fws, fwe, cs, boc } = data;
        
        await pool.execute(
            `INSERT INTO predictions (id, user_id, predicted_period_start, predicted_period_end,
             predicted_ovulation_date, fertile_window_start, fertile_window_end,
             confidence_score, based_on_cycles, algorithm_version)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [id, userId, pps, ppe, pod, fws, fwe, cs, boc, '1.0.0']
        );
        return this.getCurrent(userId);
    }

    async save(userId, data) {
        await this.deactivateAll(userId);
        return this.create(userId, data);
    }

    async calculateAndSave(userId) {
        // Récupérer les cycles complétés
        const [cycles] = await pool.execute(
            "SELECT AVG(cycle_length) as acl, AVG(period_length) as apl, COUNT(*) as cc FROM cycles WHERE user_id = ? AND status = 'COMPLETED' AND cycle_length IS NOT NULL ORDER BY start_date DESC LIMIT 6",
            [userId]
        );
        
        let avgCycleLength = cycles[0]?.acl || 28;
        let avgPeriodLength = cycles[0]?.apl || 5;
        let cycleCount = cycles[0]?.cc || 0;

        // Si pas de cycles complétés, utiliser les valeurs par défaut de l'utilisateur
        if (cycleCount === 0) {
            const [user] = await pool.execute(
                'SELECT avg_cycle_length, avg_period_length FROM users WHERE id = ?',
                [userId]
            );
            if (user.length > 0) {
                avgCycleLength = user[0].avg_cycle_length || 28;
                avgPeriodLength = user[0].avg_period_length || 5;
            }
        }

        // Récupérer la dernière date de règles (cycles + daily_logs)
        let lastPeriodDate = null;
        
        // D'abord chercher dans daily_logs
        const [logs] = await pool.execute(
            "SELECT MAX(log_date) as lpd FROM daily_logs WHERE user_id = ? AND period_flow IN ('LIGHT','MEDIUM','HEAVY')",
            [userId]
        );
        lastPeriodDate = logs[0]?.lpd;

        // Sinon chercher dans cycles
        if (!lastPeriodDate) {
            const [lastCycle] = await pool.execute(
                "SELECT start_date FROM cycles WHERE user_id = ? ORDER BY start_date DESC LIMIT 1",
                [userId]
            );
            lastPeriodDate = lastCycle[0]?.start_date;
        }

        if (!lastPeriodDate) return null;

        const lpd = new Date(lastPeriodDate);
        
        // Calculer les dates
        const ps = new Date(lpd);
        ps.setDate(ps.getDate() + Math.round(avgCycleLength));
        
        const pe = new Date(ps);
        pe.setDate(pe.getDate() + Math.round(avgPeriodLength));
        
        const ov = new Date(ps);
        ov.setDate(ov.getDate() - 14);
        
        const fs = new Date(ov);
        fs.setDate(fs.getDate() - 5);
        
        const fe = new Date(ov);
        fe.setDate(fe.getDate() + 1);

        const confidence = Math.min(cycleCount / 3, 1.0);

        return this.save(userId, {
            pps: ps.toISOString().split('T')[0],
            ppe: pe.toISOString().split('T')[0],
            pod: ov.toISOString().split('T')[0],
            fws: fs.toISOString().split('T')[0],
            fwe: fe.toISOString().split('T')[0],
            cs: confidence,
            boc: cycleCount || 1
        });
    }
}

module.exports = new PredictionModel();
