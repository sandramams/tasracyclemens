/**
 * JOB DE PRÉDICTION DE CYCLE
 * 
 * Exécution : Tous les jours à 6h00
 * 
 * RÔLE : Recalculer les prédictions de cycle pour toutes les utilisatrices actives
 * Cela permet d'avoir des prédictions toujours à jour
 */

const pool = require('../config/database');
const CyclePredictionService = require('../services/cyclePrediction.service');
const PredictionModel = require('../models/PredictionModel');

const cyclePredictionJob = {
    
    async execute() {
        console.log('🔮 Début du calcul des prédictions...');
        
        try {
            // Récupérer toutes les utilisatrices actives
            const [users] = await pool.execute(
                `SELECT id, email FROM users 
                 WHERE is_active = TRUE AND deleted_at IS NULL`
            );
            
            console.log(`   👥 ${users.length} utilisatrices à traiter`);
            
            let successCount = 0;
            let skipCount = 0;
            let errorCount = 0;
            
            // Traiter chaque utilisatrice
            for (const user of users) {
                try {
                    // Vérifier si l'utilisatrice a des cycles complétés
                    const [cycleCount] = await pool.execute(
                        `SELECT COUNT(*) as count FROM cycles 
                         WHERE user_id = ? AND status = 'COMPLETED'`,
                        [user.id]
                    );
                    
                    if (cycleCount[0].count === 0) {
                        skipCount++;
                        continue; // Pas assez de données
                    }
                    
                    // Recalculer les prédictions
                    await PredictionModel.calculateAndSave(user.id);
                    successCount++;
                    
                } catch (error) {
                    console.error(`    Erreur pour ${user.email}:`, error.message);
                    errorCount++;
                }
            }
            
            console.log(` Prédictions terminées : ${successCount} succès, ${skipCount} ignorées, ${errorCount} erreurs`);
            
            return { success: true, successCount, skipCount, errorCount };
            
        } catch (error) {
            console.error(' Erreur job prédictions:', error.message);
            return { success: false, error: error.message };
        }
    }
};

module.exports = cyclePredictionJob;