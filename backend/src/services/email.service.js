/**
 * SERVICE D'EMAILS
 * 
 * RÔLE : Gérer tous les envois d'emails
 * 
 * Templates :
 * - Bienvenue
 * - Réinitialisation mot de passe
 * - Rapport hebdomadaire
 * - Confirmation d'email
 */

const transporter = require('../config/mail');

class EmailService {
    
    /**
     * Email de bienvenue
     */
    async sendWelcome(user) {
        return transporter.send({
            to: user.email,
            subject: '🌸 Bienvenue sur TasraCycleMens !',
            html: `
                <div style="font-family: Arial; max-width: 600px; margin: auto;">
                    <div style="background: linear-gradient(135deg, #FF69B4, #FFB6C1); 
                                color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
                        <h1>🌸 Bienvenue ${user.name || ''} !</h1>
                    </div>
                    <div style="padding: 20px; background: white; border: 1px solid #eee;">
                        <h2>Votre voyage commence maintenant</h2>
                        <p>Avec TasraCycleMens, vous pouvez :</p>
                        <ul>
                            <li>📅 Suivre votre cycle menstruel</li>
                            <li>🔮 Recevoir des prédictions personnalisées</li>
                            <li>📝 Journaliser vos symptômes</li>
                            <li>📚 Accéder à des articles éducatifs</li>
                        </ul>
                        <p>Prenez soin de vous ! 💖</p>
                    </div>
                </div>
            `
        });
    }
    
    /**
     * Email de réinitialisation de mot de passe
     */
    async sendPasswordReset(user, resetToken) {
        const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
        
        return transporter.send({
            to: user.email,
            subject: '🔐 Réinitialisation de mot de passe',
            html: `
                <div style="font-family: Arial; max-width: 600px; margin: auto;">
                    <div style="background: #FF69B4; color: white; padding: 20px; 
                                text-align: center; border-radius: 10px 10px 0 0;">
                        <h1>🔐 Mot de passe oublié</h1>
                    </div>
                    <div style="padding: 20px; background: white; border: 1px solid #eee;">
                        <p>Bonjour ${user.name || ''},</p>
                        <p>Cliquez sur le bouton ci-dessous pour réinitialiser votre mot de passe :</p>
                        <div style="text-align: center; margin: 20px 0;">
                            <a href="${resetUrl}" 
                               style="background: #FF69B4; color: white; padding: 12px 30px; 
                                      text-decoration: none; border-radius: 25px;">
                                Réinitialiser mon mot de passe
                            </a>
                        </div>
                        <p style="color: #999; font-size: 12px;">
                            Ce lien expire dans 1 heure. Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.
                        </p>
                    </div>
                </div>
            `
        });
    }
    
    /**
     * Email de rapport hebdomadaire
     */
    async sendWeeklyReport(user, reportData) {
        return transporter.send({
            to: user.email,
            subject: '📊 Votre rapport hebdomadaire TasraCycleMens',
            html: `
                <div style="font-family: Arial; max-width: 600px; margin: auto;">
                    <div style="background: linear-gradient(135deg, #667eea, #764ba2); 
                                color: white; padding: 20px; text-align: center; 
                                border-radius: 10px 10px 0 0;">
                        <h1>📊 Rapport Hebdomadaire</h1>
                    </div>
                    <div style="padding: 20px; background: white; border: 1px solid #eee;">
                        <h2>Votre semaine en résumé :</h2>
                        <ul>
                            <li>📝 Jours de saisie : ${reportData.daysLogged || 0}/7</li>
                            <li>😊 Humeur dominante : ${reportData.dominantMood || 'N/A'}</li>
                            <li>💊 Médicaments pris : ${reportData.medicationsTaken || 0} fois</li>
                            <li>🏃‍♀️ Exercice : ${reportData.exerciseMinutes || 0} minutes</li>
                        </ul>
                    </div>
                </div>
            `
        });
    }
}

module.exports = new EmailService();