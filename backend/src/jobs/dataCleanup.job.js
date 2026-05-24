/**
 * JOB DE NETTOYAGE DES DONNÉES
 * 
 * Exécution : 1er de chaque mois à 2h00
 * 
 * RÔLE : Supprimer les données obsolètes pour conformité RGPD
 * - Comptes supprimés depuis +30 jours (suppression définitive)
 * - Tokens de réinitialisation expirés
 * - Logs de notifications > 90 jours
 * - Exports > 30 jours
 */

const pool = require('../config/database');

const dataCleanupJob = {
    
    async execute() {
        console.log(' Début du nettoyage des données...');
        
        try {
            let totalCleaned = 0;
            
            // 1. Supprimer définitivement les comptes supprimés depuis +30 jours
            const [deletedAccounts] = await pool.execute(
                `DELETE FROM users 
                 WHERE deleted_at IS NOT NULL 
                 AND deleted_at < DATE_SUB(NOW(), INTERVAL 30 DAY)`
            );
            console.log(`    ${deletedAccounts.affectedRows} comptes supprimés définitivement`);
            totalCleaned += deletedAccounts.affectedRows;
            
            // 2. Supprimer les tokens de réinitialisation expirés
            const [expiredTokens] = await pool.execute(
                `DELETE FROM password_resets 
                 WHERE expires_at < NOW() OR used = TRUE`
            );
            console.log(`    ${expiredTokens.affectedRows} tokens de réinitialisation nettoyés`);
            totalCleaned += expiredTokens.affectedRows;
            
            // 3. Supprimer les logs de notifications > 90 jours
            const [oldNotifications] = await pool.execute(
                `DELETE FROM notification_logs 
                 WHERE sent_at < DATE_SUB(NOW(), INTERVAL 90 DAY)`
            );
            console.log(`   📱 ${oldNotifications.affectedRows} logs de notifications nettoyés`);
            totalCleaned += oldNotifications.affectedRows;
            
            // 4. Supprimer les exports > 30 jours
            const [oldExports] = await pool.execute(
                `DELETE FROM data_exports 
                 WHERE created_at < DATE_SUB(NOW(), INTERVAL 30 DAY)`
            );
            console.log(`    ${oldExports.affectedRows} exports nettoyés`);
            totalCleaned += oldExports.affectedRows;
            
            // 5. Supprimer les prédictions inactives > 90 jours
            const [oldPredictions] = await pool.execute(
                `DELETE FROM predictions 
                 WHERE is_active = FALSE 
                 AND calculated_at < DATE_SUB(NOW(), INTERVAL 90 DAY)`
            );
            console.log(`    ${oldPredictions.affectedRows} prédictions anciennes nettoyées`);
            totalCleaned += oldPredictions.affectedRows;
            
            console.log(` Nettoyage terminé : ${totalCleaned} enregistrements supprimés`);
            
            return { success: true, totalCleaned };
            
        } catch (error) {
            console.error(' Erreur job nettoyage:', error.message);
            return { success: false, error: error.message };
        }
    }
};

module.exports = dataCleanupJob;