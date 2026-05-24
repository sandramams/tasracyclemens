/**
 * SERVICE DE PARTAGE AVEC PARTENAIRE
 * 
 * RÔLE : Permettre le partage sécurisé des données de cycle
 * avec un partenaire, médecin ou parent
 */

const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class PartnerService {
    
    /**
     * Créer une invitation de partage
     */
    async createInvitation(ownerId, { partner_email, access_type, permissions }) {
        const id = uuidv4();
        const inviteToken = uuidv4();
        
        await pool.execute(
            `INSERT INTO sharing (id, owner_id, shared_with_email, access_type, access_level, 
             share_cycles, share_symptoms, share_temperature, share_notes, status, invite_token)
             VALUES (?, ?, ?, ?, 'READ_ONLY', ?, ?, ?, ?, 'PENDING', ?)`,
            [
                id, ownerId, partner_email, access_type,
                permissions?.cycles !== false,
                permissions?.symptoms !== false,
                permissions?.temperature || false,
                permissions?.notes || false,
                inviteToken
            ]
        );
        
        return { id, invite_token: inviteToken, status: 'PENDING' };
    }
    
    /**
     * Accepter une invitation
     */
    async acceptInvitation(inviteToken, userId) {
        const [rows] = await pool.execute(
            'SELECT * FROM sharing WHERE invite_token = ? AND status = ?',
            [inviteToken, 'PENDING']
        );
        
        if (!rows.length) return null;
        
        await pool.execute(
            `UPDATE sharing 
             SET status = 'ACCEPTED', shared_with_user_id = ?, accepted_at = NOW() 
             WHERE id = ?`,
            [userId, rows[0].id]
        );
        
        return { success: true, sharing_id: rows[0].id };
    }
    
    /**
     * Récupérer les partages créés par l'utilisateur
     */
    async getMySharings(ownerId) {
        const [sharings] = await pool.execute(
            `SELECT s.*, u.name as shared_with_name, u.email as shared_with_email_user
             FROM sharing s
             LEFT JOIN users u ON s.shared_with_user_id = u.id
             WHERE s.owner_id = ?
             ORDER BY s.created_at DESC`,
            [ownerId]
        );
        return sharings;
    }
    
    /**
     * Récupérer les partages reçus
     */
    async getSharedWithMe(userId) {
        const [sharings] = await pool.execute(
            `SELECT s.*, u.name as owner_name, u.email as owner_email
             FROM sharing s
             JOIN users u ON s.owner_id = u.id
             WHERE s.shared_with_user_id = ? AND s.status = 'ACCEPTED'`,
            [userId]
        );
        return sharings;
    }
    
    /**
     * Révoquer un accès
     */
    async revokeAccess(sharingId, ownerId) {
        await pool.execute(
            'UPDATE sharing SET status = ? WHERE id = ? AND owner_id = ?',
            ['REVOKED', sharingId, ownerId]
        );
    }
    
    /**
     * Ajouter un commentaire sur un partage
     */
    async addComment(sharingId, authorId, comment, commentDate) {
        const id = uuidv4();
        
        await pool.execute(
            `INSERT INTO sharing_comments (id, sharing_id, author_id, comment, comment_date)
             VALUES (?, ?, ?, ?, ?)`,
            [id, sharingId, authorId, comment, commentDate]
        );
        
        return { id, comment, comment_date: commentDate };
    }
    
    /**
     * Récupérer les données partagées (pour le partenaire)
     */
    async getSharedData(sharingId, viewerId) {
        const [sharing] = await pool.execute(
            'SELECT * FROM sharing WHERE id = ? AND shared_with_user_id = ? AND status = ?',
            [sharingId, viewerId, 'ACCEPTED']
        );
        
        if (!sharing.length) return null;
        
        const s = sharing[0];
        const data = {};
        
        if (s.share_cycles) {
            const [cycles] = await pool.execute(
                'SELECT * FROM cycles WHERE user_id = ? ORDER BY start_date DESC LIMIT 3',
                [s.owner_id]
            );
            data.cycles = cycles;
        }
        
        if (s.share_symptoms) {
            const [logs] = await pool.execute(
                `SELECT dl.log_date, dl.period_flow
                 FROM daily_logs dl
                 WHERE dl.user_id = ? AND dl.log_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
                 ORDER BY dl.log_date DESC`,
                [s.owner_id]
            );
            data.recent_logs = logs;
        }
        
        return {
            sharing: s,
            data
        };
    }
}

module.exports = new PartnerService();