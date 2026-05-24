// Configuration Logger Winston
/**
 * Configuration du logger Winston
 * 
 * RÔLE : Enregistrer les événements de l'application :
 * - Requêtes HTTP
 * - Erreurs
 * - Événements métier (connexions, inscriptions)
 * - Débogage en développement
 * 
 * Niveaux de log (du plus important au moins important) :
 * - error : Erreurs critiques (arrêt du serveur)
 * - warn  : Avertissements (email non envoyé)
 * - info  : Informations (utilisateur connecté)
 * - debug : Débogage (requêtes SQL)
 */
const winston = require('winston');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

// Créer le dossier de logs s'il n'existe pas
const logDir = process.env.LOG_FILE_PATH || './storage/logs';
if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
}

// Format personnalisé
const customFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.printf(({ timestamp, level, message, stack }) => {
        if (stack) {
            return `${timestamp} [${level.toUpperCase()}] ${message}\n${stack}`;
        }
        return `${timestamp} [${level.toUpperCase()}] ${message}`;
    })
);

// Créer le logger
const logger = winston.createLogger({
    level: process.env.LOG_LEVEL || 'debug',
    format: customFormat,
    transports: [
        // Console (tous les niveaux en développement)
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.colorize(),
                winston.format.simple()
            )
        }),
        
        // Fichier pour les erreurs
        new winston.transports.File({
            filename: path.join(logDir, 'error.log'),
            level: 'error',
            maxsize: 5242880, // 5MB
            maxFiles: 5
        }),
        
        // Fichier pour tous les logs
        new winston.transports.File({
            filename: path.join(logDir, 'app.log'),
            maxsize: 5242880, // 5MB
            maxFiles: 10
        })
    ]
});

// En production, ne pas logger en console le niveau debug
if (process.env.NODE_ENV === 'production') {
    logger.transports[0].level = 'info';
}

/**
 * Middleware Express pour logger les requêtes HTTP
 */
logger.requestLogger = (req, res, next) => {
    const start = Date.now();
    
    res.on('finish', () => {
        const duration = Date.now() - start;
        logger.info(`${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`);
    });
    
    next();
};

module.exports = logger;