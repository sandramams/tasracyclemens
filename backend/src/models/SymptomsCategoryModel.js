/**
 * MODÈLE SYMPTOM CATEGORY
 * Table virtuelle - les catégories sont dérivées de la colonne category dans symptoms
 * Ce modèle fournit des méthodes utilitaires pour les catégories
 */
const pool = require('../config/database');

class SymptomCategoryModel {
    async findAll() {
        const [rows] = await pool.execute(
            'SELECT DISTINCT category FROM symptoms WHERE is_active = TRUE ORDER BY category'
        );
        return rows.map(r => ({
            name: r.category,
            displayName: this.getDisplayName(r.category),
            icon: this.getCategoryIcon(r.category),
            symptomCount: 0
        }));
    }

    async findAllWithCounts() {
        const [rows] = await pool.execute(
            'SELECT category, COUNT(*) as count FROM symptoms WHERE is_active = TRUE GROUP BY category ORDER BY category'
        );
        return rows.map(r => ({
            name: r.category,
            displayName: this.getDisplayName(r.category),
            icon: this.getCategoryIcon(r.category),
            count: r.count
        }));
    }

    getDisplayName(category) {
        const names = {
            'PHYSICAL': 'Symptômes Physiques',
            'EMOTIONAL': 'Symptômes Émotionnels',
            'VAGINAL_DISCHARGE': 'Pertes Vaginales',
            'DIGESTIVE': 'Problèmes Digestifs',
            'SKIN': 'Peau et Cheveux',
            'ENERGY': 'Énergie et Sommeil',
            'OTHER': 'Autres'
        };
        return names[category] || category;
    }

    getCategoryIcon(category) {
        const icons = {
            'PHYSICAL': '🤒',
            'EMOTIONAL': '😊',
            'VAGINAL_DISCHARGE': '💧',
            'DIGESTIVE': '🫄',
            'SKIN': '💆',
            'ENERGY': '⚡',
            'OTHER': '📋'
        };
        return icons[category] || '📋';
    }
}

module.exports = new SymptomCategoryModel();