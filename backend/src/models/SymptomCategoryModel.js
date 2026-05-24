const pool = require('../config/database');
class SymptomCategoryModel {
    async findAll() {
        const [r] = await pool.execute('SELECT DISTINCT category FROM symptoms WHERE is_active=TRUE ORDER BY category');
        return r.map(c => ({ name: c.category, displayName: this.getDisplayName(c.category), icon: this.getCategoryIcon(c.category) }));
    }
    async findAllWithCounts() {
        const [r] = await pool.execute('SELECT category,COUNT(*) as count FROM symptoms WHERE is_active=TRUE GROUP BY category ORDER BY category');
        return r.map(c => ({ name: c.category, displayName: this.getDisplayName(c.category), icon: this.getCategoryIcon(c.category), count: c.count }));
    }
    getDisplayName(c) { const n={'PHYSICAL':'Symptômes Physiques','EMOTIONAL':'Symptômes Émotionnels','VAGINAL_DISCHARGE':'Pertes Vaginales','DIGESTIVE':'Problèmes Digestifs','SKIN':'Peau et Cheveux','ENERGY':'Énergie et Sommeil','OTHER':'Autres'}; return n[c]||c; }
    getCategoryIcon(c) { const i={'PHYSICAL':'🤒','EMOTIONAL':'😊','VAGINAL_DISCHARGE':'💧','DIGESTIVE':'🫄','SKIN':'💆','ENERGY':'⚡','OTHER':'📋'}; return i[c]||'📋'; }
}
module.exports = new SymptomCategoryModel();
