// Configuration Auth JWT
/**
 * Configuration de l'authentification JWT
 * 
 * RÔLE : Centraliser les paramètres d'authentification :
 * - Durée de vie des tokens
 * - Algorithmes de signature
 * - Configuration des cookies sécurisés
 */
require('dotenv').config();

module.exports = {
    // Token d'accès (utilisé pour les requêtes API)
    accessToken: {
        secret: process.env.JWT_SECRET,
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
        algorithm: 'HS256'
    },
    
    // Token de rafraîchissement (pour obtenir un nouveau token d'accès)
    refreshToken: {
        secret: process.env.JWT_REFRESH_SECRET,
        expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
        algorithm: 'HS256'
    },
    
    // Configuration des cookies (pour le frontend web)
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 jours en ms
    },
    
    // Hashage des mots de passe
    password: {
        saltRounds: 12,      // Nombre de rounds bcrypt
        minLength: 8,        // Longueur minimale du mot de passe
        requireNumbers: true, // Exiger au moins un chiffre
        requireSymbols: false // Exiger au moins un symbole
    }
};