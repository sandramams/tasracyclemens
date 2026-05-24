const pool = require('../config/database');
class UserSavedArticleModel {
    async findByUser(userId) { const [r]=await pool.execute('SELECT ua.*,a.title,a.slug,a.category,a.image_url FROM user_article_views ua JOIN articles a ON ua.article_id=a.id WHERE ua.user_id=? ORDER BY ua.viewed_at DESC',[userId]); return r; }
    async save(userId, articleId) { await pool.execute('INSERT INTO user_article_views (id,user_id,article_id) VALUES (UUID(),?,?) ON DUPLICATE KEY UPDATE viewed_at=NOW()',[userId,articleId]); }
    async unsave(userId, articleId) { await pool.execute('DELETE FROM user_article_views WHERE user_id=? AND article_id=?',[userId,articleId]); }
    async isSaved(userId, articleId) { const [r]=await pool.execute('SELECT id FROM user_article_views WHERE user_id=? AND article_id=?',[userId,articleId]); return r.length>0; }
}
module.exports = new UserSavedArticleModel();
