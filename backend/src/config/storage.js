// Configuration Stockage Fichiers
/**
 * Configuration du stockage de fichiers
 * 
 * RÔLE : Gérer l'upload et le stockage des fichiers :
 * - Photos de profil (avatars)
 * - Images d'articles
 * - Exports PDF/CSV
 * 
 * Modes supportés :
 * - Local : stockage dans ./storage/uploads/
 * - Cloudinary : stockage cloud (gratuit jusqu'à 25GB)
 */
const path = require('path');
const fs = require('fs');
require('dotenv').config();

// Chemin de base pour le stockage local
const UPLOAD_PATH = process.env.UPLOAD_PATH || './storage/uploads';

// S'assurer que les dossiers existent
const ensureDirectories = () => {
    const dirs = [
        path.join(UPLOAD_PATH, 'avatars'),
        path.join(UPLOAD_PATH, 'temp'),
        path.join(UPLOAD_PATH, 'exports')
    ];
    
    dirs.forEach(dir => {
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
    });
};

ensureDirectories();

module.exports = {
    // Chemin de base
    basePath: UPLOAD_PATH,
    
    // Taille maximale des fichiers (5MB par défaut)
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024,
    
    // Types de fichiers autorisés pour les avatars
    allowedImageTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    
    // Types de fichiers autorisés pour les documents
    allowedDocTypes: ['application/pdf', 'text/csv', 'application/json'],
    
    // Configuration Cloudinary (optionnel)
    cloudinary: process.env.CLOUDINARY_CLOUD_NAME ? {
        cloudName: process.env.CLOUDINARY_CLOUD_NAME,
        apiKey: process.env.CLOUDINARY_API_KEY,
        apiSecret: process.env.CLOUDINARY_API_SECRET
    } : null,
    
    // Dossiers
    dirs: {
        avatars: path.join(UPLOAD_PATH, 'avatars'),
        temp: path.join(UPLOAD_PATH, 'temp'),
        exports: path.join(UPLOAD_PATH, 'exports')
    }
};