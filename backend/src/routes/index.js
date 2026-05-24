/**
 * ROUTEUR PRINCIPAL
 * 
 * RÔLE : Centraliser et monter toutes les routes de l'API
 * Appliquer le rate limiter global
 * Définir la route de health check
 * 
 * Structure :
 * /api/auth/*        → Authentification
 * /api/users/*       → Utilisateurs
 * /api/cycles/*      → Cycles menstruels
 * /api/daily-logs/*  → Journal quotidien
 * /api/symptoms/*    → Symptômes
 * /api/predictions/* → Prédictions
 * /api/notifications/* → Notifications
 * /api/articles/*    → Articles éducatifs
 * /api/reminders/*   → Rappels
 * /api/goals/*       → Objectifs santé
 * /api/health/*      → Métriques santé
 * /api/partners/*    → Partage avec partenaire
 * /api/products/*    → Produits menstruels
 * /api/achievements/*→ Badges et récompenses
 * /api/contraception/* → Contraception
 * /api/pregnancy/*   → Grossesse
 * /api/medications/* → Médicaments
 * /api/exports/*     → Export données
 * /api/analytics/*   → Analytiques
 * /api/sharing/*     → Partage
 */

const router = require('express').Router();
const { general: generalLimiter } = require('../middleware/rateLimiter.middleware');

// Appliquer le rate limiter à TOUTES les routes API
router.use(generalLimiter);

// ==========================================
// ROUTES PRINCIPALES (ESSENTIELLES)
// ==========================================
router.use('/auth', require('./auth.routes'));
router.use('/users', require('./user.routes'));
router.use('/cycles', require('./cycle.routes'));
router.use('/daily-logs', require('./dailyLog.routes'));
router.use('/symptoms', require('./symptom.routes'));
router.use('/predictions', require('./prediction.routes'));

// ==========================================
// ROUTES SECONDAIRES (COMPLÉMENTAIRES)
// ==========================================
router.use('/notifications', require('./notification.routes'));
router.use('/articles', require('./article.routes'));
router.use('/reminders', require('./reminder.routes'));
router.use('/goals', require('./goal.routes'));
router.use('/health', require('./health.routes'));
router.use('/partners', require('./partner.routes'));
router.use('/products', require('./periodProduct.routes'));
router.use('/achievements', require('./achievement.routes'));
router.use('/contraception', require('./contraception.routes'));
router.use('/pregnancy', require('./pregnancy.routes'));
router.use('/medications', require('./medication.routes'));

// ==========================================
// ROUTES AVANCÉES
// ==========================================
router.use('/exports', require('./export.routes'));
router.use('/analytics', require('./analytics.routes'));
router.use('/upload', require('./upload.routes'));
router.use('/community', require('./community.routes'));
router.use('/sharing', require('./sharing.routes'));
router.use('/sharing-data', require('./sharingData.routes'));

// ==========================================
// HEALTH CHECK
// ==========================================
router.get('/health', (req, res) => {
    const os = require('os');
    res.json({
        success: true,
        message: '🌸 TasraCycleMens API opérationnelle',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development',
        database: process.env.DB_NAME || 'cyclo_db',
        uptime: process.uptime(),
        memory: {
            total: Math.round(os.totalmem() / 1024 / 1024),
            free: Math.round(os.freemem() / 1024 / 1024),
            usage: Math.round((1 - os.freemem() / os.totalmem()) * 100)
        }
    });
});

// ==========================================
// DOCUMENTATION DES ROUTES (utile pour le dev)
// ==========================================
router.get('/routes', (req, res) => {
    const routes = [];
    
    const extractRoutes = (stack, basePath = '') => {
        stack.forEach(layer => {
            if (layer.route) {
                const methods = Object.keys(layer.route.methods).join(', ').toUpperCase();
                routes.push({
                    method: methods,
                    path: basePath + layer.route.path
                });
            }
            if (layer.name === 'router' && layer.handle.stack) {
                const routerPath = layer.regexp.source
                    .replace('\\/?(?=\\/|$)', '')
                    .replace(/\\\//g, '/')
                    .replace(/\^/g, '')
                    .replace(/\?/g, '');
                extractRoutes(layer.handle.stack, basePath + '/' + routerPath);
            }
        });
    };
    
    extractRoutes(router.stack);
    
    res.json({
        success: true,
        message: 'Routes disponibles',
        count: routes.length,
        routes: routes.sort((a, b) => a.path.localeCompare(b.path))
    });
});

module.exports = router;