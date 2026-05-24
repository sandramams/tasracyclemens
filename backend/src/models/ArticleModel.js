const pool = require('../config/database');
class ArticleModel {
    async findAll(filters={}) { let sql='SELECT * FROM articles WHERE is_published=TRUE'; const params=[]; if(filters.category) { sql+=' AND category=?'; params.push(filters.category); } sql+=' ORDER BY published_at DESC LIMIT ? OFFSET ?'; params.push(filters.limit||20,filters.offset||0); const [r]=await pool.execute(sql,params); return r; }
    async findBySlug(slug) { const [r]=await pool.execute('SELECT * FROM articles WHERE slug=? AND is_published=TRUE',[slug]); return r[0]||null; }
    async findById(id) { const [r]=await pool.execute('SELECT * FROM articles WHERE id=?',[id]); return r[0]||null; }
    async findFeatured(limit=5) { const [r]=await pool.execute('SELECT * FROM articles WHERE is_published=TRUE AND is_featured=TRUE ORDER BY published_at DESC LIMIT ?',[String(limit)]); return r; }
    async search(query) { const [r]=await pool.execute("SELECT * FROM articles WHERE is_published=TRUE AND (title LIKE ? OR content LIKE ?) LIMIT 20",[`%${query}%`,`%${query}%`]); return r; }
    async incrementViews(id) { await pool.execute('UPDATE articles SET view_count=view_count+1 WHERE id=?',[id]); }
}
module.exports = new ArticleModel();
