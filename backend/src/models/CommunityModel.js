const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class CommunityModel {
    
    // ===== PUBLICATIONS =====
    
    async findAll(limit = 20, offset = 0) {
        const [rows] = await pool.execute(
            `SELECT p.*, u.name as user_name,
                    (SELECT COUNT(*) FROM community_likes WHERE post_id = p.id) as likes_count,
                    (SELECT COUNT(*) FROM community_comments WHERE post_id = p.id) as comments_count
             FROM community_posts p
             JOIN users u ON p.user_id = u.id
             WHERE p.is_published = TRUE
             ORDER BY p.created_at DESC
             LIMIT ? OFFSET ?`,
            [String(limit), String(offset)]
        );
        return rows;
    }
    
    async findById(postId) {
        const [rows] = await pool.execute(
            `SELECT p.*, u.name as user_name
             FROM community_posts p
             JOIN users u ON p.user_id = u.id
             WHERE p.id = ? AND p.is_published = TRUE`,
            [postId]
        );
        return rows[0] || null;
    }
    
    async findByUser(userId, limit = 20) {
        const [rows] = await pool.execute(
            `SELECT p.*, u.name as user_name
             FROM community_posts p
             JOIN users u ON p.user_id = u.id
             WHERE p.user_id = ? AND p.is_published = TRUE
             ORDER BY p.created_at DESC
             LIMIT ?`,
            [userId, String(limit)]
        );
        return rows;
    }
    
    async create(userId, data) {
        const id = uuidv4();
        const { content, image_url, video_url, category } = data;
        
        await pool.execute(
            `INSERT INTO community_posts (id, user_id, content, image_url, video_url, category)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [id, userId, content, image_url || null, video_url || null, category || 'ADVICE']
        );
        
        return this.findById(id);
    }
    
    async update(id, userId, data) {
        const { content, category } = data;
        await pool.execute(
            `UPDATE community_posts SET content = ?, category = ? WHERE id = ? AND user_id = ?`,
            [content, category, id, userId]
        );
        return this.findById(id);
    }
    
    async delete(id, userId) {
        await pool.execute(
            'UPDATE community_posts SET is_published = FALSE WHERE id = ? AND user_id = ?',
            [id, userId]
        );
    }
    
    // ===== LIKES =====
    
    async toggleLike(postId, userId) {
        const [existing] = await pool.execute(
            'SELECT id FROM community_likes WHERE post_id = ? AND user_id = ?',
            [postId, userId]
        );
        
        if (existing.length > 0) {
            await pool.execute('DELETE FROM community_likes WHERE post_id = ? AND user_id = ?', [postId, userId]);
            return { liked: false };
        } else {
            await pool.execute(
                'INSERT INTO community_likes (id, post_id, user_id) VALUES (?, ?, ?)',
                [uuidv4(), postId, userId]
            );
            return { liked: true };
        }
    }
    
    async isLiked(postId, userId) {
        const [rows] = await pool.execute(
            'SELECT id FROM community_likes WHERE post_id = ? AND user_id = ?',
            [postId, userId]
        );
        return rows.length > 0;
    }
    
    // ===== COMMENTAIRES =====
    
    async getComments(postId) {
        const [rows] = await pool.execute(
            `SELECT c.*, u.name as user_name
             FROM community_comments c
             JOIN users u ON c.user_id = u.id
             WHERE c.post_id = ?
             ORDER BY c.created_at ASC`,
            [postId]
        );
        return rows;
    }
    
    async addComment(postId, userId, content) {
        const id = uuidv4();
        await pool.execute(
            'INSERT INTO community_comments (id, post_id, user_id, content) VALUES (?, ?, ?, ?)',
            [id, postId, userId, content]
        );
        
        const [rows] = await pool.execute(
            `SELECT c.*, u.name as user_name
             FROM community_comments c
             JOIN users u ON c.user_id = u.id
             WHERE c.id = ?`,
            [id]
        );
        return rows[0];
    }
    
    async deleteComment(commentId, userId) {
        await pool.execute(
            'DELETE FROM community_comments WHERE id = ? AND user_id = ?',
            [commentId, userId]
        );
    }
}

module.exports = new CommunityModel();
