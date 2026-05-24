/**
 * Configuration du service d'envoi d'emails
 * 
 * RÔLE : Envoyer des emails transactionnels :
 * - Email de bienvenue après inscription
 * - Réinitialisation de mot de passe
 * - Rappels de règles
 * - Alertes d'ovulation
 * - Rapports hebdomadaires
 * 
 * Utilise Gmail avec un mot de passe d'application
 * (500 emails/jour gratuits)
 */
const nodemailer = require('nodemailer');
require('dotenv').config();

/**
 * Création du transporteur email
 * 
 * Options Gmail :
 * - service: 'gmail' utilise les paramètres SMTP préconfigurés
 * - auth.user : votre adresse Gmail complète
 * - auth.pass : mot de passe d'application (PAS votre mot de passe Gmail)
 */
const transporter = nodemailer.createTransport({
    service: process.env.MAIL_SERVICE || 'gmail',
    auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASSWORD
    },
    // Options de performance
    pool: true,              // Réutiliser les connexions SMTP
    maxConnections: 5,       // Maximum 5 connexions simultanées
    maxMessages: 100,        // Maximum 100 emails par connexion
    rateDelta: 1000,         // 1 seconde entre les lots
    rateLimit: 5             // 5 emails maximum par lot
});

/**
 * Vérifie la connexion au serveur email
 * Appelée au démarrage (non bloquant si échec)
 * 
 * @returns {boolean} true si le service email est disponible
 */
transporter.verifyConnection = async () => {
    try {
        await transporter.verify();
        console.log('✅ Email connecté :', process.env.MAIL_USER);
        return true;
    } catch (error) {
        console.warn('⚠️  Email non disponible :', error.message);
        console.warn('   Les emails ne seront pas envoyés');
        console.warn('   Vérifiez MAIL_USER et MAIL_PASSWORD dans .env');
        return false;
    }
};

/**
 * Envoie un email de manière générique
 * 
 * @param {Object} options - { to, subject, html, text, attachments }
 * @returns {Object} { success, messageId, error }
 */
transporter.send = async ({ to, subject, html, text, attachments = [] }) => {
    try {
        const info = await transporter.sendMail({
            from: `"${process.env.MAIL_FROM_NAME || 'TasraCycleMens'}" <${process.env.MAIL_FROM}>`,
            to: Array.isArray(to) ? to.join(', ') : to,
            subject,
            html,
            text: text || (html ? html.replace(/<[^>]*>/g, '') : ''),
            attachments
        });
        
        console.log('📧 Email envoyé :', info.messageId);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('❌ Erreur envoi email :', error.message);
        return { success: false, error: error.message };
    }
};

module.exports = transporter;