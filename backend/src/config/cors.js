// Configuration CORS
/**
 * Configuration CORS (Cross-Origin Resource Sharing)
 * 
 * RÔLE : Définir quels domaines peuvent accéder à l'API
 * Protège contre les requêtes non autorisées depuis d'autres sites
 */
require('dotenv').config();

module.exports = {
    // Origines autorisées
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    
    // En développement, autoriser plusieurs origines
    origins: process.env.NODE_ENV === 'development' 
        ? ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:19006']
        : [process.env.FRONTEND_URL],
    
    // Méthodes HTTP autorisées
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    
    // Headers autorisés
    allowedHeaders: [
        'Content-Type',
        'Authorization',
        'X-Requested-With',
        'Accept',
        'Origin'
    ],
    
    // Exposer ces headers au client
    exposedHeaders: ['Content-Range', 'X-Total-Count'],
    
    // Autoriser les cookies et l'authentification
    credentials: true,
    
    // Durée de mise en cache du preflight (OPTIONS)
    maxAge: 86400 // 24 heures
};