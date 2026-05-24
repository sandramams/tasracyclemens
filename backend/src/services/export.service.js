/**
 * SERVICE D'EXPORT DE DONNÉES
 * 
 * RÔLE : Permettre aux utilisatrices d'exporter leurs données
 * 
 * Formats supportés :
 * - CSV  : Pour Excel/Google Sheets
 * - JSON : Pour développeurs/analyse
 * - PDF  : Pour partage avec un médecin
 */

const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs').promises;
const path = require('path');

class ExportService {
    
    /**
     * Exporter les cycles en CSV
     */
    async exportCyclesCSV(userId) {
        const [cycles] = await pool.execute(
            `SELECT start_date, end_date, cycle_length, period_length, status, notes, created_at
             FROM cycles WHERE user_id = ? ORDER BY start_date ASC`,
            [userId]
        );
        
        if (!cycles.length) return null;
        
        // Créer l'en-tête CSV
        const headers = ['Date début', 'Date fin', 'Durée cycle', 'Durée règles', 'Statut', 'Notes', 'Créé le'];
        const rows = cycles.map(c => [
            c.start_date,
            c.end_date || '',
            c.cycle_length || '',
            c.period_length || '',
            c.status === 'COMPLETED' ? 'Terminé' : 'En cours',
            `"${(c.notes || '').replace(/"/g, '""')}"`,
            c.created_at
        ]);
        
        return this.toCSV(headers, rows);
    }
    
    /**
     * Exporter le journal quotidien en CSV
     */
    async exportDailyLogsCSV(userId, startDate, endDate) {
        const [logs] = await pool.execute(
            `SELECT log_date, period_flow, mood, weight, temperature, 
                    sleep_hours, sleep_quality, notes
             FROM daily_logs 
             WHERE user_id = ? AND log_date BETWEEN ? AND ?
             ORDER BY log_date ASC`,
            [userId, startDate || '2000-01-01', endDate || '2099-12-31']
        );
        
        if (!logs.length) return null;
        
        const headers = ['Date', 'Flux', 'Humeur', 'Poids', 'Température', 'Sommeil (h)', 'Qualité sommeil', 'Notes'];
        const rows = logs.map(l => [
            l.log_date,
            l.period_flow,
            l.mood || '',
            l.weight || '',
            l.temperature || '',
            l.sleep_hours || '',
            l.sleep_quality || '',
            `"${(l.notes || '').replace(/"/g, '""')}"`
        ]);
        
        return this.toCSV(headers, rows);
    }
    
    /**
     * Exporter les symptômes en CSV
     */
    async exportSymptomsCSV(userId) {
        const [data] = await pool.execute(
            `SELECT dl.log_date, s.name as symptom_name, s.category, ds.intensity, ds.notes
             FROM daily_symptoms ds
             JOIN daily_logs dl ON ds.daily_log_id = dl.id
             JOIN symptoms s ON ds.symptom_id = s.id
             WHERE dl.user_id = ?
             ORDER BY dl.log_date DESC`,
            [userId]
        );
        
        if (!data.length) return null;
        
        const headers = ['Date', 'Symptôme', 'Catégorie', 'Intensité', 'Notes'];
        const rows = data.map(d => [
            d.log_date,
            d.symptom_name,
            d.category,
            d.intensity,
            `"${(d.notes || '').replace(/"/g, '""')}"`
        ]);
        
        return this.toCSV(headers, rows);
    }
    
    /**
     * Exporter toutes les données en JSON
     */
    async exportAllJSON(userId) {
        const [user] = await pool.execute(
            'SELECT id, email, name, age, objective, created_at FROM users WHERE id = ?',
            [userId]
        );
        
        const [cycles] = await pool.execute(
            'SELECT * FROM cycles WHERE user_id = ? ORDER BY start_date ASC',
            [userId]
        );
        
        const [logs] = await pool.execute(
            'SELECT * FROM daily_logs WHERE user_id = ? ORDER BY log_date ASC',
            [userId]
        );
        
        return {
            exported_at: new Date().toISOString(),
            user: user[0] || null,
            cycles: cycles,
            daily_logs: logs,
            total_cycles: cycles.length,
            total_logs: logs.length
        };
    }
    
    /**
     * Convertir des données en CSV
     */
    toCSV(headers, rows) {
        const headerLine = headers.join(',');
        const dataLines = rows.map(row => row.join(','));
        return [headerLine, ...dataLines].join('\n');
    }
    
    /**
     * Sauvegarder un fichier d'export
     */
    async saveExportFile(userId, format, content) {
        const id = uuidv4();
        const filename = `export_${userId}_${Date.now()}.${format}`;
        const filepath = path.join(process.env.UPLOAD_PATH || './storage/uploads', 'exports', filename);
        
        // S'assurer que le dossier existe
        const dir = path.dirname(filepath);
        await fs.mkdir(dir, { recursive: true });
        
        // Écrire le fichier
        await fs.writeFile(filepath, content);
        
        // Enregistrer dans la base
        await pool.execute(
            `INSERT INTO data_exports (id, user_id, format, file_url, file_size, status)
             VALUES (?, ?, ?, ?, ?, 'COMPLETED')`,
            [id, userId, format.toUpperCase(), filepath, Buffer.byteLength(content)]
        );
        
        return {
            id,
            filename,
            format,
            size: Buffer.byteLength(content)
        };
    }
    
    /**
     * Créer une demande d'export
     */
    async requestExport(userId, format, dateRangeStart, dateRangeEnd) {
        const id = uuidv4();
        
        await pool.execute(
            `INSERT INTO data_exports (id, user_id, format, date_range_start, date_range_end, status)
             VALUES (?, ?, ?, ?, ?, 'PENDING')`,
            [id, userId, format.toUpperCase(), dateRangeStart || null, dateRangeEnd || null]
        );
        
        return { id, status: 'PENDING', message: 'Export en cours de traitement' };
    }
    
    /**
     * Récupérer les exports d'un utilisateur
     */
    async getUserExports(userId) {
        const [exports] = await pool.execute(
            'SELECT * FROM data_exports WHERE user_id = ? ORDER BY created_at DESC LIMIT 20',
            [userId]
        );
        return exports;
    }
}

module.exports = new ExportService();