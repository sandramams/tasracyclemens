const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class PartnerModel {
    
    async findByOwner(ownerId) {
        const [rows] = await pool.execute(
            `SELECT * FROM sharing WHERE owner_id = ? ORDER BY created_at DESC`,
            [ownerId]
        );
        return rows;
    }

    async findBySharedWith(userId) {
        const [rows] = await pool.execute(
            `SELECT s.*, u.name as owner_name, u.email as owner_email 
             FROM sharing s JOIN users u ON s.owner_id = u.id 
             WHERE s.shared_with_user_id = ? AND s.status = 'ACCEPTED'`,
            [userId]
        );
        return rows;
    }

    async createInvitation(ownerId, email, accessType, permissions) {
        const id = uuidv4();
        const token = uuidv4();
        
        console.log('📧 Création invitation:', { ownerId, email, accessType, permissions });
        
        await pool.execute(
            `INSERT INTO sharing (id, owner_id, shared_with_email, access_type, 
             share_cycles, share_symptoms, share_temperature, share_notes, invite_token) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id, ownerId, email, accessType || 'PARTNER',
                permissions?.cycles !== false ? 1 : 0,
                permissions?.symptoms !== false ? 1 : 0,
                permissions?.temperature ? 1 : 0,
                permissions?.notes ? 1 : 0,
                token
            ]
        );
        
        console.log('✅ Invitation créée:', { id, token });
        
        return { id, invite_token: token, status: 'PENDING', email };
    }

    async accept(token, userId) {
        console.log('✅ Acceptation invitation:', { token, userId });
        await pool.execute(
            `UPDATE sharing SET status = 'ACCEPTED', shared_with_user_id = ?, accepted_at = NOW() 
             WHERE invite_token = ? AND status = 'PENDING'`,
            [userId, token]
        );
    }

    async revoke(id, ownerId) {
        console.log('🗑️ Révocation:', { id, ownerId });
        await pool.execute(
            `UPDATE sharing SET status = 'REVOKED' WHERE id = ? AND owner_id = ?`,
            [id, ownerId]
        );
    }
}

module.exports = new PartnerModel();
