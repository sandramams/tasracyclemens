/**
 * CONTROLLER DES SYMPTÔMES
 * 
 * Gère :
 * - GET /api/symptoms                 : Tous les symptômes
 * - GET /api/symptoms/category/:cat   : Par catégorie
 * - GET /api/symptoms/common          : Symptômes courants
 * - GET /api/symptoms/:id             : Détail d'un symptôme
 */

const { SymptomModel } = require('../models');
const ApiResponse = require('../utils/apiResponse');

const symptomController = {
    /**
     * Récupérer tous les symptômes actifs
     */
    getAll: async (req, res, next) => {
        try {
            const symptoms = await SymptomModel.findAll();
            
            // Grouper par catégorie
            const grouped = {};
            symptoms.forEach(s => {
                if (!grouped[s.category]) {
                    grouped[s.category] = {
                        category: s.category,
                        category_name: getCategoryName(s.category),
                        symptoms: []
                    };
                }
                grouped[s.category].symptoms.push(s);
            });

            return ApiResponse.success(res, 'Symptômes récupérés', {
                total: symptoms.length,
                categories: Object.keys(grouped).length,
                grouped: Object.values(grouped),
                flat: symptoms
            });
        } catch (error) {
            next(error);
        }
    },

    /**
     * Récupérer les symptômes par catégorie
     */
    getByCategory: async (req, res, next) => {
        try {
            const { category } = req.params;
            const validCategories = ['PHYSICAL', 'EMOTIONAL', 'VAGINAL_DISCHARGE', 
                                     'DIGESTIVE', 'SKIN', 'ENERGY', 'OTHER'];
            
            if (!validCategories.includes(category)) {
                return ApiResponse.badRequest(res, `Catégorie invalide. Valide: ${validCategories.join(', ')}`);
            }

            const symptoms = await SymptomModel.findByCategory(category);
            
            return ApiResponse.success(res, `Symptômes ${getCategoryName(category)}`, {
                category,
                category_name: getCategoryName(category),
                count: symptoms.length,
                symptoms
            });
        } catch (error) {
            next(error);
        }
    },

    /**
     * Récupérer les symptômes les plus courants
     */
    getCommon: async (req, res, next) => {
        try {
            const pool = require('../config/database');
            const [symptoms] = await pool.execute(
                'SELECT * FROM symptoms WHERE is_common = TRUE AND is_active = TRUE ORDER BY sort_order ASC'
            );
            
            return ApiResponse.success(res, 'Symptômes courants', symptoms);
        } catch (error) {
            next(error);
        }
    },

    /**
     * Récupérer un symptôme par son ID
     */
    getById: async (req, res, next) => {
        try {
            const symptom = await SymptomModel.findById(req.params.id);
            
            if (!symptom) {
                return ApiResponse.notFound(res, 'Symptôme non trouvé');
            }

            return ApiResponse.success(res, 'Symptôme', symptom);
        } catch (error) {
            next(error);
        }
    }
};

/**
 * Retourne le nom lisible d'une catégorie
 */
function getCategoryName(cat) {
    const names = {
        'PHYSICAL': 'Symptômes Physiques',
        'EMOTIONAL': 'Symptômes Émotionnels',
        'VAGINAL_DISCHARGE': 'Pertes Vaginales',
        'DIGESTIVE': 'Problèmes Digestifs',
        'SKIN': 'Peau et Cheveux',
        'ENERGY': 'Énergie et Sommeil',
        'OTHER': 'Autres'
    };
    return names[cat] || cat;
}

module.exports = symptomController;