const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class SharingMessageModel {
    
    async findBySharing(sharingId, limit = 50) {
        const [rows] = await pool.execute(
            `SELECT sm.*, u.name as sender_name 
             FROM sharing_messages sm 
             JOIN users u ON sm.sender_id = u.id 
             WHERE sm.sharing_id = ? 
             ORDER BY sm.created_at ASC 
             LIMIT ?`,
            [sharingId, String(limit)]
        );
        return rows;
    }
    
    async send(sharingId, senderId, message) {
        const id = uuidv4();
        await pool.execute(
            'INSERT INTO sharing_messages (id, sharing_id, sender_id, message) VALUES (?, ?, ?, ?)',
            [id, sharingId, senderId, message]
        );
        
        const [rows] = await pool.execute(
            `SELECT sm.*, u.name as sender_name 
             FROM sharing_messages sm 
             JOIN users u ON sm.sender_id = u.id 
             WHERE sm.id = ?`,
            [id]
        );
        return rows[0];
    }
}

module.exports = new SharingMessageModel();
