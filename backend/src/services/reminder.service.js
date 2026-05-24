/**
 * SERVICE DE RAPPELS
 * 
 * RÔLE : Gérer les rappels configurables par l'utilisatrice
 * 
 * Types de rappels :
 * - Règles (X jours avant)
 * - Ovulation
 * - Pilule contraceptive
 * - Médicaments
 * - Personnalisé
 */

const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class ReminderService {
    
    /**
     * Créer un rappel
     */
    async create(userId, reminderData) {
        const id = uuidv4();
        const { title, type, reminder_time, days_before, recurrence, is_active } = reminderData;
        
        await pool.execute(
            `INSERT INTO reminders (id, user_id, title, type, reminder_time, days_before, recurrence, is_active)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [id, userId, title, type, reminder_time, days_before || 0, recurrence || 'once', is_active !== false]
        );
        
        return this.getById(id, userId);
    }
    
    /**
     * Récupérer tous les rappels d'un utilisateur
     */
    async getUserReminders(userId) {
        const [reminders] = await pool.execute(
            'SELECT * FROM reminders WHERE user_id = ? ORDER BY reminder_time ASC',
            [userId]
        );
        return reminders;
    }
    
    /**
     * Récupérer les rappels actifs qui doivent être envoyés maintenant
     */
    async getDueReminders() {
        const now = new Date();
        const currentTime = now.toTimeString().split(' ')[0].substring(0, 5); // HH:MM
        
        const [reminders] = await pool.execute(
            `SELECT r.*, u.email, u.name, u.device_token
             FROM reminders r
             JOIN users u ON r.user_id = u.id
             WHERE r.is_active = TRUE 
             AND r.reminder_time = ?
             AND u.notification_enabled = TRUE`,
            [currentTime]
        );
        
        return reminders;
    }
    
    /**
     * Récupérer un rappel par ID
     */
    async getById(id, userId) {
        const [rows] = await pool.execute(
            'SELECT * FROM reminders WHERE id = ? AND user_id = ?',
            [id, userId]
        );
        return rows[0] || null;
    }
    
    /**
     * Mettre à jour un rappel
     */
    async update(id, userId, updateData) {
        const fields = ['title', 'type', 'reminder_time', 'days_before', 'recurrence', 'is_active'];
        const sets = [], vals = [];
        
        for (const [k, v] of Object.entries(updateData)) {
            if (fields.includes(k) && v !== undefined) {
                sets.push(`${k} = ?`);
                vals.push(v);
            }
        }
        
        if (!sets.length) return this.getById(id, userId);
        
        vals.push(id, userId);
        await pool.execute(
            `UPDATE reminders SET ${sets.join(', ')} WHERE id = ? AND user_id = ?`,
            vals
        );
        
        return this.getById(id, userId);
    }
    
    /**
     * Supprimer un rappel
     */
    async delete(id, userId) {
        await pool.execute(
            'DELETE FROM reminders WHERE id = ? AND user_id = ?',
            [id, userId]
        );
    }
    
    /**
     * Activer/Désactiver un rappel
     */
    async toggle(id, userId) {
        const reminder = await this.getById(id, userId);
        if (!reminder) return null;
        
        await pool.execute(
            'UPDATE reminders SET is_active = ? WHERE id = ? AND user_id = ?',
            [!reminder.is_active, id, userId]
        );
        
        return this.getById(id, userId);
    }
    
    /**
     * Créer les rappels par défaut pour un nouvel utilisateur
     */
    async createDefaultReminders(userId) {
        const defaults = [
            {
                title: 'Rappel de règles',
                type: 'period',
                reminder_time: '08:00',
                days_before: 2,
                recurrence: 'cycle_dependent'
            },
            {
                title: 'Période d\'ovulation',
                type: 'ovulation',
                reminder_time: '09:00',
                days_before: 0,
                recurrence: 'cycle_dependent'
            },
            {
                title: 'Astuce du jour',
                type: 'daily_tip',
                reminder_time: '10:00',
                days_before: 0,
                recurrence: 'daily'
            }
        ];
        
        for (const reminder of defaults) {
            await this.create(userId, reminder);
        }
    }
}

module.exports = new ReminderService();