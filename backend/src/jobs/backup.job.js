/**
 * JOB DE SAUVEGARDE DE LA BASE DE DONNÉES
 * 
 * Exécution : Tous les jours à 3h00
 * 
 * RÔLE : Créer une sauvegarde SQL de la base de données
 * Les sauvegardes sont stockées dans storage/backups/
 */

const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const backupJob = {
    
    async execute() {
        console.log('💾 Début de la sauvegarde de la base de données...');
        
        try {
            // Créer le dossier de backup si nécessaire
            const backupDir = path.join(__dirname, '..', '..', 'storage', 'backups');
            if (!fs.existsSync(backupDir)) {
                fs.mkdirSync(backupDir, { recursive: true });
            }
            
            // Nom du fichier de backup
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const filename = `backup_${process.env.DB_NAME}_${timestamp}.sql`;
            const filepath = path.join(backupDir, filename);
            
            // Commande mysqldump
            const command = `mysqldump -h ${process.env.DB_HOST} -u ${process.env.DB_USER} -p${process.env.DB_PASSWORD} ${process.env.DB_NAME} > ${filepath}`;
            
            // Exécuter la sauvegarde
            exec(command, (error, stdout, stderr) => {
                if (error) {
                    console.error(`   ❌ Erreur sauvegarde: ${error.message}`);
                    return;
                }
                if (stderr) {
                    console.warn(`   ⚠️  Avertissement: ${stderr}`);
                }
                
                // Vérifier la taille du fichier
                const stats = fs.statSync(filepath);
                const fileSizeMB = (stats.size / (1024 * 1024)).toFixed(2);
                
                console.log(`   ✅ Sauvegarde créée : ${filename} (${fileSizeMB} MB)`);
                
                // Supprimer les sauvegardes de + de 30 jours
                cleanupOldBackups(backupDir);
            });
            
            return { success: true, filename };
            
        } catch (error) {
            console.error('❌ Erreur job sauvegarde:', error.message);
            
            // Fallback : sauvegarde simplifiée via Node.js
            console.log('   🔄 Tentative de sauvegarde alternative...');
            return await this.simpleBackup();
        }
    },
    
    /**
     * Sauvegarde simplifiée (export des tables principales en JSON)
     */
    async simpleBackup() {
        try {
            const pool = require('../config/database');
            const backupDir = path.join(__dirname, '..', '..', 'storage', 'backups');
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            
            // Exporter les tables principales
            const tables = ['users', 'cycles', 'daily_logs', 'symptoms', 'predictions'];
            const backup = {};
            
            for (const table of tables) {
                try {
                    const [rows] = await pool.execute(`SELECT * FROM ${table} LIMIT 1000`);
                    backup[table] = rows;
                } catch (e) {
                    backup[table] = { error: e.message };
                }
            }
            
            const filename = `backup_json_${timestamp}.json`;
            const filepath = path.join(backupDir, filename);
            
            fs.writeFileSync(filepath, JSON.stringify(backup, null, 2));
            
            const stats = fs.statSync(filepath);
            const fileSizeMB = (stats.size / (1024 * 1024)).toFixed(2);
            
            console.log(`   ✅ Sauvegarde JSON créée : ${filename} (${fileSizeMB} MB)`);
            
            return { success: true, filename, method: 'json' };
            
        } catch (error) {
            console.error('   ❌ Sauvegarde alternative échouée:', error.message);
            return { success: false, error: error.message };
        }
    }
};

/**
 * Supprimer les sauvegardes de plus de 30 jours
 */
function cleanupOldBackups(backupDir) {
    try {
        const files = fs.readdirSync(backupDir);
        const now = Date.now();
        const maxAge = 30 * 24 * 60 * 60 * 1000; // 30 jours en ms
        
        let deletedCount = 0;
        
        files.forEach(file => {
            const filepath = path.join(backupDir, file);
            const stats = fs.statSync(filepath);
            
            if (now - stats.mtimeMs > maxAge) {
                fs.unlinkSync(filepath);
                deletedCount++;
            }
        });
        
        if (deletedCount > 0) {
            console.log(`   🗑️  ${deletedCount} anciennes sauvegardes supprimées`);
        }
    } catch (error) {
        console.warn(`   ⚠️  Nettoyage backups: ${error.message}`);
    }
}

module.exports = backupJob;