/**
 * Configuration Firebase Cloud Messaging (FCM)
 * 
 * RÔLE : Envoyer des notifications push sur les téléphones :
 * - "Vos règles arrivent dans 3 jours"
 * - "Vous êtes en période d'ovulation"
 * - "Rappel : prendre votre pilule"
 * - Astuce quotidienne
 * 
 * Prérequis :
 * 1. Créer un projet sur https://console.firebase.google.com
 * 2. Générer une clé de compte de service (JSON)
 * 3. Copier les valeurs dans le fichier .env
 */
require('dotenv').config();

let firebaseApp = null;
let admin = null;

/**
 * Initialise Firebase Admin SDK
 * Appelée au démarrage du serveur (non bloquant si échec)
 * 
 * @returns {boolean} true si Firebase est initialisé
 */
const initFirebase = () => {
    try {
        // Vérifier que toutes les variables sont définies
        if (!process.env.FIREBASE_PROJECT_ID || 
            !process.env.FIREBASE_CLIENT_EMAIL || 
            !process.env.FIREBASE_PRIVATE_KEY ||
            process.env.FIREBASE_PROJECT_ID === 'votre_project_id') {
            console.warn('⚠️  Firebase non configuré (variables manquantes)');
            console.warn('   Les notifications push seront désactivées');
            return false;
        }

        admin = require('firebase-admin');
        
        // Initialiser avec les credentials du compte de service
        firebaseApp = admin.initializeApp({
            credential: admin.credential.cert({
                projectId: process.env.FIREBASE_PROJECT_ID,
                clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
                // IMPORTANT : Remplacer les \n échappés par de vrais retours à la ligne
                privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
            })
        });

        console.log('✅ Firebase initialisé :', process.env.FIREBASE_PROJECT_ID);
        return true;
    } catch (error) {
        console.warn('⚠️  Firebase erreur :', error.message);
        console.warn('   Vérifiez FIREBASE_PRIVATE_KEY (doit contenir \\n)');
        return false;
    }
};

/**
 * Récupère l'instance Firebase
 * Lance une erreur si Firebase n'est pas initialisé
 * 
 * @returns {Object} Instance Firebase Admin
 */
const getFirebase = () => {
    if (!firebaseApp) {
        throw new Error('Firebase non initialisé');
    }
    return firebaseApp;
};

/**
 * Vérifie si Firebase est disponible
 * 
 * @returns {boolean}
 */
const isAvailable = () => {
    return firebaseApp !== null && admin !== null;
};

/**
 * Envoie une notification push à un appareil
 * 
 * @param {string} deviceToken - Token FCM de l'appareil cible
 * @param {string} title - Titre de la notification
 * @param {string} body - Corps de la notification
 * @param {Object} data - Données supplémentaires (optionnel)
 * @returns {Object} Résultat de l'envoi
 */
const sendNotification = async (deviceToken, title, body, data = {}) => {
    if (!isAvailable()) {
        console.log('📱 [SIMULÉ] Notification :', title, '-', body);
        return { success: false, reason: 'Firebase non configuré' };
    }

    try {
        const message = {
            notification: { title, body },
            data: { ...data, click_action: 'FLUTTER_NOTIFICATION_CLICK' },
            token: deviceToken
        };

        const response = await admin.messaging().send(message);
        console.log('📱 Notification envoyée :', response);
        return { success: true, messageId: response };
    } catch (error) {
        console.error('❌ Erreur notification :', error.message);
        
        // Gérer les tokens invalides
        if (error.code === 'messaging/registration-token-not-registered') {
            return { success: false, error: 'TOKEN_INVALID', message: 'Le token n\'est plus valide' };
        }
        
        return { success: false, error: error.message };
    }
};

/**
 * Envoie une notification à plusieurs appareils
 * 
 * @param {string[]} deviceTokens - Liste des tokens FCM
 * @param {string} title - Titre
 * @param {string} body - Corps
 * @param {Object} data - Données supplémentaires
 */
const sendMulticast = async (deviceTokens, title, body, data = {}) => {
    if (!isAvailable()) {
        console.log('📱 [SIMULÉ] Multicast :', title, '-', deviceTokens.length, 'appareils');
        return { success: false, reason: 'Firebase non configuré' };
    }

    try {
        const message = {
            notification: { title, body },
            data,
            tokens: deviceTokens
        };

        const response = await admin.messaging().sendEachForMulticast(message);
        console.log('📱 Multicast :', response.successCount, 'succès,', response.failureCount, 'échecs');
        
        return {
            success: true,
            successCount: response.successCount,
            failureCount: response.failureCount,
            responses: response.responses
        };
    } catch (error) {
        console.error(' Erreur multicast :', error.message);
        return { success: false, error: error.message };
    }
};

module.exports = {
    init: initFirebase,
    get: getFirebase,
    isAvailable,
    sendNotification,
    sendMulticast
};