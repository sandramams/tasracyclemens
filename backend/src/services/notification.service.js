const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');
const transporter = require('../config/mail');
const { isAvailable, sendNotification, sendMulticast } = require('../config/firebase');

class NotificationService {
    
    /**
     * Envoyer un rappel de règles
     */
    async sendPeriodReminder(userId) {
        try {
            const user = await this.getUser(userId);
            if (!user || !user.notification_enabled) {
                console.log('🔕 Notifications désactivées pour', userId);
                return { success: false, reason: 'Notifications désactivées' };
            }
            
            const title = '🌸 Rappel de règles';
            const body = 'Vos règles sont prévues bientôt. Préparez vos produits !';
            
            // 1. Notification push Firebase
            let pushResult = null;
            if (user.device_token && isAvailable()) {
                pushResult = await sendNotification(user.device_token, title, body, {
                    type: 'PERIOD_REMINDER',
                    click_action: 'OPEN_CYCLE'
                });
                console.log('📱 Push envoyé:', pushResult);
            } else {
                console.log('📱 Push simulé (pas de token ou Firebase non configuré)');
            }
            
            // 2. Email
            if (user.email) {
                try {
                    await transporter.sendMail({
                        from: `"TasraCycleMens" <${process.env.MAIL_FROM}>`,
                        to: user.email,
                        subject: title,
                        html: `<div style="font-family:Arial;padding:20px;background:#FFF5F5;border-radius:12px">
                            <h2>🌸 ${title}</h2><p>Bonjour ${user.name || ''},</p>
                            <p>${body}</p><p>Prenez soin de vous ! 💖</p>
                        </div>`
                    });
                    console.log('📧 Email envoyé à', user.email);
                } catch (emailErr) {
                    console.log('⚠️ Email non envoyé:', emailErr.message);
                }
            }
            
            // 3. Sauvegarder dans la base
            await this.logNotification(userId, 'PERIOD_REMINDER', title, body);
            
            return { success: true, push: pushResult };
            
        } catch (error) {
            console.error('❌ Erreur rappel règles:', error.message);
            return { success: false, error: error.message };
        }
    }
    
    /**
     * Envoyer une alerte d'ovulation
     */
    async sendOvulationAlert(userId, date) {
        try {
            const user = await this.getUser(userId);
            if (!user?.notification_enabled) return { success: false };
            
            const title = '🥚 Période d\'ovulation';
            const body = `Votre ovulation est prévue aujourd'hui.`;
            
            if (user.device_token && isAvailable()) {
                await sendNotification(user.device_token, title, body, {
                    type: 'OVULATION_ALERT', date: date
                });
            }
            
            await this.logNotification(userId, 'OVULATION_ALERT', title, body);
            return { success: true };
            
        } catch (error) {
            console.error('❌ Erreur alerte ovulation:', error.message);
            return { success: false };
        }
    }
    
    /**
     * Envoyer une notification de fenêtre fertile
     */
    async sendFertileWindowAlert(userId, start, end) {
        try {
            const user = await this.getUser(userId);
            if (!user?.notification_enabled) return { success: false };
            
            const title = '✨ Fenêtre fertile';
            const body = `Votre période fertile commence aujourd'hui.`;
            
            if (user.device_token && isAvailable()) {
                await sendNotification(user.device_token, title, body, {
                    type: 'FERTILE_WINDOW', start: start, end: end
                });
            }
            
            await this.logNotification(userId, 'FERTILE_WINDOW', title, body);
            return { success: true };
            
        } catch (error) {
            console.error('❌ Erreur alerte fertile:', error.message);
            return { success: false };
        }
    }
    
    /**
     * Envoyer un rappel de pilule
     */
    async sendPillReminder(userId) {
        try {
            const user = await this.getUser(userId);
            if (!user?.notification_enabled) return { success: false };
            
            const title = '💊 Rappel pilule';
            const body = 'Il est l\'heure de prendre votre pilule contraceptive.';
            
            if (user.device_token && isAvailable()) {
                await sendNotification(user.device_token, title, body, {
                    type: 'PILL_REMINDER'
                });
            }
            
            return { success: true };
            
        } catch (error) {
            console.error('❌ Erreur rappel pilule:', error.message);
            return { success: false };
        }
    }
    
    /**
     * Envoyer l'astuce du jour
     */
    async sendDailyTip(userId, tip) {
        try {
            const user = await this.getUser(userId);
            if (!user?.notification_enabled) return { success: false };
            
            const title = '�� Astuce du jour';
            const body = tip?.length > 100 ? tip.substring(0, 97) + '...' : (tip || 'Prenez soin de vous aujourd\'hui !');
            
            if (user.device_token && isAvailable()) {
                await sendNotification(user.device_token, title, body, {
                    type: 'DAILY_TIP'
                });
            }
            
            await this.logNotification(userId, 'DAILY_TIP', title, body);
            return { success: true };
            
        } catch (error) {
            console.error('❌ Erreur astuce:', error.message);
            return { success: false };
        }
    }
    
    /**
     * Envoyer une notification de badge
     */
    async sendAchievementNotification(userId, achievement) {
        try {
            const user = await this.getUser(userId);
            if (!user?.notification_enabled) return { success: false };
            
            const title = '🏆 Nouveau badge !';
            const body = `Vous avez débloqué : ${achievement?.name || 'un badge'} !`;
            
            if (user.device_token && isAvailable()) {
                await sendNotification(user.device_token, title, body, {
                    type: 'ACHIEVEMENT',
                    achievement_id: achievement?.id
                });
            }
            
            await this.logNotification(userId, 'ACHIEVEMENT', title, body);
            return { success: true };
            
        } catch (error) {
            console.error('❌ Erreur badge:', error.message);
            return { success: false };
        }
    }
    
    /**
     * Récupérer un utilisateur
     */
    async getUser(userId) {
        try {
            const [rows] = await pool.execute(
                'SELECT id, name, email, device_token, notification_enabled FROM users WHERE id = ? AND deleted_at IS NULL',
                [userId]
            );
            return rows[0] || null;
        } catch (error) {
            console.error('❌ Erreur getUser:', error.message);
            return null;
        }
    }
    
    /**
     * Logger une notification dans la base
     */
    async logNotification(userId, type, title, message) {
        try {
            const id = uuidv4();
            await pool.execute(
                `INSERT INTO notification_logs (id, user_id, type, title, message, sent_at)
                 VALUES (?, ?, ?, ?, ?, NOW())`,
                [id, userId, type, title, message]
            );
            console.log(`📝 Notification loggée: ${type} pour ${userId}`);
        } catch (error) {
            console.error('❌ Erreur log notification:', error.message);
        }
    }
    
    /**
     * Récupérer les notifications d'un utilisateur
     */
    async getUserNotifications(userId, limit = 20) {
        try {
            const [rows] = await pool.execute(
                'SELECT * FROM notification_logs WHERE user_id = ? ORDER BY sent_at DESC LIMIT ?',
                [userId, String(limit)]
            );
            return rows;
        } catch (error) {
            return [];
        }
    }
    
    /**
     * Compter les notifications non lues
     */
    async countUnread(userId) {
        try {
            const [rows] = await pool.execute(
                'SELECT COUNT(*) as count FROM notification_logs WHERE user_id = ? AND read_at IS NULL',
                [userId]
            );
            return rows[0]?.count || 0;
        } catch (error) {
            return 0;
        }
    }
    
    /**
     * Marquer une notification comme lue
     */
    async markAsRead(notificationId, userId) {
        try {
            await pool.execute(
                'UPDATE notification_logs SET read_at = NOW() WHERE id = ? AND user_id = ?',
                [notificationId, userId]
            );
        } catch (error) {
            console.error('❌ Erreur markAsRead:', error.message);
        }
    }
    
    /**
     * Marquer toutes les notifications comme lues
     */
    async markAllAsRead(userId) {
        try {
            await pool.execute(
                'UPDATE notification_logs SET read_at = NOW() WHERE user_id = ? AND read_at IS NULL',
                [userId]
            );
        } catch (error) {
            console.error('❌ Erreur markAllAsRead:', error.message);
        }
    }
}

module.exports = new NotificationService();
