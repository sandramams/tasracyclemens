/**
 * SCHEDULER CENTRAL - Gestionnaire de toutes les tâches planifiées
 * 
 * RÔLE : Démarrer et superviser tous les cron jobs
 * 
 * Planning :
 * - Toutes les heures    : Vérifier les rappels à envoyer
 * - Tous les jours à 6h  : Calculer les prédictions de cycle
 * - Tous les jours à 8h  : Envoyer les rappels du jour
 * - Tous les jours à 9h  : Envoyer l'astuce du jour
 * - Tous les jours à 3h  : Sauvegarde base de données
 * - Tous les dimanches    : Vérifier les achievements
 * - 1er du mois à 2h      : Nettoyage données obsolètes
 * - Tous les jours à 10h  : Envoyer notifications planifiées
 */

const cron = require('node-cron');
const pool = require('../config/database');

class Scheduler {
    
    constructor() {
        this.jobs = [];
        this.isRunning = false;
    }
    
    /**
     * Démarrer tous les jobs planifiés
     */
    start() {
        if (this.isRunning) {
            console.log('⚠️  Les jobs sont déjà en cours d\'exécution');
            return;
        }
        
        console.log('⏰ Démarrage des tâches planifiées...\n');
        
        // 1. Vérification des rappels (toutes les heures)
        this.schedule('0 * * * *', 'Rappels horaires', async () => {
            const reminderJob = require('./reminder.job');
            await reminderJob.execute();
        });
        
        // 2. Calcul des prédictions (tous les jours à 6h)
        this.schedule('0 6 * * *', 'Prédictions quotidiennes', async () => {
            const predictionJob = require('./cyclePrediction.job');
            await predictionJob.execute();
        });
        
        // 3. Envoi des notifications planifiées (tous les jours à 8h)
        this.schedule('0 8 * * *', 'Notifications du jour', async () => {
            const notificationJob = require('./notification.job');
            await notificationJob.execute();
        });
        
        // 4. Astuce du jour (tous les jours à 9h)
        this.schedule('0 9 * * *', 'Astuce du jour', async () => {
            const dailyTipJob = require('./dailyTip.job');
            await dailyTipJob.execute();
        });
        
        // 5. Sauvegarde base de données (tous les jours à 3h)
        this.schedule('0 3 * * *', 'Sauvegarde BDD', async () => {
            const backupJob = require('./backup.job');
            await backupJob.execute();
        });
        
        // 6. Vérification des achievements (tous les dimanches à 12h)
        this.schedule('0 12 * * 0', 'Vérification achievements', async () => {
            const achievementJob = require('./achievement.job');
            await achievementJob.execute();
        });
        
        // 7. Nettoyage données obsolètes (1er du mois à 2h)
        this.schedule('0 2 1 * *', 'Nettoyage mensuel', async () => {
            const cleanupJob = require('./dataCleanup.job');
            await cleanupJob.execute();
        });
        
        this.isRunning = true;
        console.log(`✅ ${this.jobs.length} tâches planifiées démarrées\n`);
    }
    
    /**
     * Planifier une tâche
     * @param {string} cronExpression - Expression cron (* * * * *)
     * @param {string} name - Nom de la tâche
     * @param {Function} task - Fonction à exécuter
     */
    schedule(cronExpression, name, task) {
        // Vérifier si la tâche est valide
        if (!cron.validate(cronExpression)) {
            console.error(` Expression cron invalide pour "${name}": ${cronExpression}`);
            return;
        }
        
        const job = cron.schedule(cronExpression, async () => {
            const startTime = Date.now();
            console.log(` [${name}] Démarrage...`);
            
            try {
                await task();
                const duration = Date.now() - startTime;
                console.log(` [${name}] Terminé en ${duration}ms`);
            } catch (error) {
                console.error(` [${name}] Erreur:`, error.message);
            }
        }, {
            scheduled: true,
            timezone: process.env.TIMEZONE || 'Africa/Nairobi'
        });
        
        this.jobs.push({ name, cronExpression, job });
        console.log(`   📅 "${name}" planifié : ${cronExpression}`);
    }
    
    /**
     * Arrêter tous les jobs
     */
    stop() {
        this.jobs.forEach(({ name, job }) => {
            job.stop();
            console.log(`   ⏹️  "${name}" arrêté`);
        });
        this.isRunning = false;
        console.log(' Tous les jobs sont arrêtés');
    }
    
    /**
     * Afficher le statut des jobs
     */
    status() {
        console.log('\n STATUT DES TÂCHES PLANIFIÉES :');
        console.log('═'.repeat(50));
        this.jobs.forEach(({ name, cronExpression }) => {
            console.log(`    ${name.padEnd(30)} → ${cronExpression}`);
        });
        console.log('═'.repeat(50));
        console.log(`   Total : ${this.jobs.length} jobs actifs\n`);
    }
    
    /**
     * Exécuter un job manuellement (pour test)
     */
    async runManually(jobName) {
        const jobMap = {
            'prediction': './cyclePrediction.job',
            'reminder': './reminder.job',
            'notification': './notification.job',
            'dailyTip': './dailyTip.job',
            'backup': './backup.job',
            'achievement': './achievement.job',
            'cleanup': './dataCleanup.job'
        };
        
        const modulePath = jobMap[jobName];
        if (!modulePath) {
            console.error(` Job "${jobName}" non trouvé`);
            return;
        }
        
        console.log(` Exécution manuelle de "${jobName}"...`);
        const job = require(modulePath);
        await job.execute();
        console.log(` "${jobName}" terminé`);
    }
}

// Singleton
const scheduler = new Scheduler();

module.exports = scheduler;