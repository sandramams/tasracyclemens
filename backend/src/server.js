/**
 * SERVER.JS - Point d'entrée principal
 * 
 * RÔLE : Démarrer le serveur HTTP et initialiser :
 * - Connexion MySQL (obligatoire)
 * - Service Email (optionnel)
 * - Firebase (optionnel)
 * - Redis (optionnel)
 * - Jobs planifiés (optionnel)
 * - Event Listeners
 * 
 * Ordre de démarrage :
 * 1. Vérifier la connexion MySQL (CRITIQUE - arrêt si échec)
 * 2. Vérifier le service email (non bloquant)
 * 3. Initialiser Firebase (non bloquant)
 * 4. Initialiser Redis (non bloquant)
 * 5. Démarrer les jobs planifiés
 * 6. Initialiser les listeners d'événements
 * 7. Démarrer le serveur HTTP
 */

require('dotenv').config();

const app = require('./app');
const pool = require('./config/database');
const transporter = require('./config/mail');
const { init: initFirebase } = require('./config/firebase');

const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

/**
 * Afficher une bannière de démarrage
 */
const displayBanner = () => {
    console.log('');
    console.log('╔══════════════════════════════════════════════╗');
    console.log('║                                              ║');
    console.log('║   🌸  TASRACYCLEMENS  -  Backend API         ║');
    console.log('║   Application de suivi menstruel              ║');
    console.log('║   Version 1.0.0                               ║');
    console.log('║                                              ║');
    console.log('╚══════════════════════════════════════════════╝');
    console.log('');
};

/**
 * Démarrer le serveur
 */
const startServer = async () => {
    try {
        displayBanner();
        
        // ==========================================
        // ÉTAPE 1 : Test connexion MySQL (OBLIGATOIRE)
        // ==========================================
        console.log('📦 [1/6] Test connexion MySQL...');
        const dbConnected = await pool.testConnection();
        
        if (!dbConnected) {
            console.error('');
            console.error('❌ Impossible de se connecter à MySQL.');
            console.error('   Vérifiez que MySQL est démarré :');
            console.error('   $ sudo service mysql status');
            console.error('   $ sudo service mysql start');
            console.error('');
            console.error('   Vérifiez votre fichier .env :');
            console.error(`   DB_HOST=${process.env.DB_HOST}`);
            console.error(`   DB_PORT=${process.env.DB_PORT}`);
            console.error(`   DB_NAME=${process.env.DB_NAME}`);
            console.error(`   DB_USER=${process.env.DB_USER}`);
            console.error('');
            process.exit(1);
        }
        console.log('');
        
        // ==========================================
        // ÉTAPE 2 : Test connexion Email (optionnel)
        // ==========================================
        console.log('📧 [2/6] Test connexion Email...');
        const emailOk = await transporter.verifyConnection();
        console.log('');
        
        // ==========================================
        // ÉTAPE 3 : Initialisation Firebase (optionnel)
        // ==========================================
        console.log('📱 [3/6] Initialisation Firebase...');
        const firebaseOk = initFirebase();
        console.log('');
        
        // ==========================================
        // ÉTAPE 4 : Initialisation Redis (optionnel)
        // ==========================================
        console.log('💾 [4/6] Initialisation Redis...');
        let redisOk = false;
        try {
            const redis = require('./config/redis');
            redisOk = await redis.init();
        } catch (e) {
            console.log('ℹ️  Redis non installé (optionnel)');
        }
        console.log('');
        
        // ==========================================
        // ÉTAPE 5 : Démarrage des jobs planifiés
        // ==========================================
        console.log('⏰ [5/6] Démarrage des tâches planifiées...');
        try {
            const scheduler = require('./jobs/scheduler');
            scheduler.start();
            scheduler.status();
        } catch (e) {
            console.warn('⚠️  Jobs non démarrés :', e.message);
        }
        console.log('');
        
        // ==========================================
        // ÉTAPE 6 : Initialisation des listeners
        // ==========================================
        console.log('👂 [6/6] Initialisation des listeners...');
        try {
            const NotificationListener = require('./listeners/notification.listener');
            const EmailListener = require('./listeners/email.listener');
            const AchievementListener = require('./listeners/achievement.listener');
            const AnalyticsListener = require('./listeners/analytics.listener');
            
            NotificationListener.init();
            EmailListener.init();
            AchievementListener.init();
            AnalyticsListener.init();
            console.log('✅ Tous les listeners initialisés');
        } catch (e) {
            console.warn('⚠️  Listeners non initialisés :', e.message);
        }
        console.log('');
        
        // ==========================================
        // DÉMARRAGE DU SERVEUR HTTP
        // ==========================================
        app.listen(PORT, () => {
            console.log('╔══════════════════════════════════════════════╗');
            console.log('║   🎉  SERVEUR DÉMARRÉ AVEC SUCCÈS !         ║');
            console.log('╠══════════════════════════════════════════════╣');
            console.log(`║   📡 URL        : http://localhost:${PORT}       ║`);
            console.log(`║   🌍 Environnement : ${NODE_ENV.padEnd(26)}║`);
            console.log(`║   🗄️  Base de données : ${(process.env.DB_NAME || 'cyclo_db').padEnd(20)}║`);
            console.log(`║   📧 Email      : ${(emailOk ? '✅ OK' : '⚠️  Non configuré').padEnd(20)}║`);
            console.log(`║   📱 Firebase   : ${(firebaseOk ? '✅ OK' : '⚠️  Non configuré').padEnd(20)}║`);
            console.log(`║   💾 Redis      : ${(redisOk ? '✅ OK' : '⚠️  Non configuré').padEnd(20)}║`);
            console.log('╠══════════════════════════════════════════════╣');
            console.log('║   📝 Health Check : /api/health              ║');
            console.log('║   📋 Routes       : /api/routes              ║');
            console.log('╚══════════════════════════════════════════════╝');
            console.log('');
            console.log('✨ Prêt à recevoir des requêtes !');
            console.log('');
        });
        
    } catch (error) {
        console.error('');
        console.error('❌ ERREUR FATALE au démarrage :', error.message);
        console.error(error.stack);
        console.error('');
        process.exit(1);
    }
};

// ==========================================
// GESTION DES ERREURS NON CAPTURÉES
// ==========================================

// Promesses rejetées non gérées
process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Unhandled Rejection at:', promise);
    console.error('   Reason:', reason);
});

// Exceptions non attrapées
process.on('uncaughtException', (error) => {
    console.error('❌ Uncaught Exception:');
    console.error('   ', error.message);
    console.error(error.stack);
    process.exit(1);
});

// Signal SIGTERM (arrêt gracieux)
process.on('SIGTERM', () => {
    console.log('');
    console.log('👋 Arrêt gracieux du serveur...');
    try {
        const scheduler = require('./jobs/scheduler');
        scheduler.stop();
    } catch (e) { /* ignore */ }
    process.exit(0);
});

// Signal SIGINT (Ctrl+C)
process.on('SIGINT', () => {
    console.log('');
    console.log('👋 Interruption (Ctrl+C) - Arrêt du serveur...');
    try {
        const scheduler = require('./jobs/scheduler');
        scheduler.stop();
    } catch (e) { /* ignore */ }
    process.exit(0);
});

// ==========================================
// DÉMARRER LE SERVEUR
// ==========================================
startServer();