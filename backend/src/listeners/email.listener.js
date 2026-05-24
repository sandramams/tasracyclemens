/**
 * LISTENER D'EMAILS
 * 
 * RÔLE : Réagir aux événements en envoyant des emails
 * 
 * Écoute :
 * - user.registered       → Email de bienvenue
 * - user.password_reset   → Email de confirmation
 * - user.deleted          → Email d'adieu
 * - cycle.completed       → Rapport de cycle (optionnel)
 */

const eventBus = require('../events/eventBus');
const EmailService = require('../services/email.service');
const pool = require('../config/database');
const NotificationEvents = require('../events/notification.events');

class EmailListener {
    
    /**
     * Initialiser tous les écouteurs
     */
    static init() {
        console.log('👂 Initialisation des listeners email...');
        
        // Quand un utilisateur s'inscrit
        eventBus.on('user.registered', async (data) => {
            try {
                // Récupérer l'utilisateur complet
                const [users] = await pool.execute(
                    'SELECT * FROM users WHERE id = ?',
                    [data.userId]
                );
                
                if (users.length > 0) {
                    const result = await EmailService.sendWelcome(users[0]);
                    if (result.success) {
                        NotificationEvents.emailSent(data.userId, 'welcome', result.messageId);
                    }
                }
            } catch (error) {
                console.error('❌ Erreur email bienvenue:', error.message);
            }
        });
        
        // Quand le mot de passe est réinitialisé
        eventBus.on('user.password_reset', async (data) => {
            try {
                console.log(`📧 Email de réinitialisation pour ${data.email}`);
                // L'email est déjà envoyé par le contrôleur
                NotificationEvents.emailSent(data.userId, 'password_reset', 'manual');
            } catch (error) {
                console.error('❌ Erreur email reset:', error.message);
            }
        });
        
        // Quand le mot de passe est changé
        eventBus.on('user.password_changed', async (data) => {
            try {
                const [users] = await pool.execute(
                    'SELECT * FROM users WHERE id = ?',
                    [data.userId]
                );
                
                if (users.length > 0) {
                    // Envoyer un email de confirmation
                    const transporter = require('../config/mail');
                    await transporter.send({
                        to: users[0].email,
                        subject: '🔐 Mot de passe modifié - TasraCycleMens',
                        html: `<p>Bonjour ${users[0].name},</p>
                               <p>Votre mot de passe a été modifié avec succès.</p>
                               <p>Si vous n'êtes pas à l'origine de cette modification, 
                               contactez-nous immédiatement.</p>`
                    });
                    NotificationEvents.emailSent(data.userId, 'password_changed', 'auto');
                }
            } catch (error) {
                console.error('❌ Erreur email password changed:', error.message);
            }
        });
        
        // Quand un compte est supprimé
        eventBus.on('user.deleted', async (data) => {
            try {
                const transporter = require('../config/mail');
                await transporter.send({
                    to: data.email,
                    subject: '💔 Compte supprimé - TasraCycleMens',
                    html: `<p>Votre compte a été supprimé.</p>
                           <p>Nous sommes tristes de vous voir partir.</p>
                           <p>Vous pouvez créer un nouveau compte à tout moment.</p>`
                });
                NotificationEvents.emailSent(data.userId, 'account_deleted', 'auto');
            } catch (error) {
                console.error('❌ Erreur email suppression:', error.message);
            }
        });
        
        // Quand un cycle est terminé (rapport hebdomadaire)
        eventBus.on('cycle.completed', async (data) => {
            try {
                // On pourrait envoyer un rapport de cycle par email
                console.log(`📊 Cycle terminé pour user ${data.userId} (${data.cycleLength} jours)`);
            } catch (error) {
                console.error('❌ Erreur email rapport:', error.message);
            }
        });
        
        console.log('✅ Listeners email initialisés');
    }
}

module.exports = EmailListener;