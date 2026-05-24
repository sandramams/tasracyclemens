/**
 * SERVICE DE CHIFFREMENT
 * 
 * RÔLE : Protéger les données sensibles des utilisatrices
 * 
 * Conformité :
 * - RGPD (Europe)
 * - HIPAA (si utilisé aux US)
 * 
 * Algorithmes :
 * - AES-256-GCM pour les données
 * - bcrypt pour les mots de passe
 */

const crypto = require('crypto');
require('dotenv').config();

class EncryptionService {
    
    constructor() {
        this.algorithm = 'aes-256-gcm';
        this.key = Buffer.from(process.env.ENCRYPTION_KEY || 'default-key-32-chars-long!!!!!', 'utf8');
        this.ivLength = 16; // 128 bits
        this.tagLength = 16; // 128 bits
    }
    
    /**
     * Chiffrer une donnée
     * @param {string} text - Texte à chiffrer
     * @returns {string} Donnée chiffrée (format: iv:tag:encrypted)
     */
    encrypt(text) {
        if (!text) return null;
        
        try {
            // Générer un vecteur d'initialisation aléatoire
            const iv = crypto.randomBytes(this.ivLength);
            
            // Créer le cipher
            const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);
            
            // Chiffrer
            let encrypted = cipher.update(text, 'utf8', 'hex');
            encrypted += cipher.final('hex');
            
            // Récupérer le tag d'authentification
            const tag = cipher.getAuthTag();
            
            // Format: iv:tag:encrypted (tout en hex)
            return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted}`;
        } catch (error) {
            console.error('Erreur de chiffrement:', error.message);
            return null;
        }
    }
    
    /**
     * Déchiffrer une donnée
     * @param {string} encryptedText - Donnée chiffrée (format: iv:tag:encrypted)
     * @returns {string} Texte déchiffré
     */
    decrypt(encryptedText) {
        if (!encryptedText) return null;
        
        try {
            // Extraire les composants
            const parts = encryptedText.split(':');
            if (parts.length !== 3) {
                throw new Error('Format de données chiffrées invalide');
            }
            
            const iv = Buffer.from(parts[0], 'hex');
            const tag = Buffer.from(parts[1], 'hex');
            const encrypted = parts[2];
            
            // Créer le decipher
            const decipher = crypto.createDecipheriv(this.algorithm, this.key, iv);
            decipher.setAuthTag(tag);
            
            // Déchiffrer
            let decrypted = decipher.update(encrypted, 'hex', 'utf8');
            decrypted += decipher.final('utf8');
            
            return decrypted;
        } catch (error) {
            console.error('Erreur de déchiffrement:', error.message);
            return null;
        }
    }
    
    /**
     * Chiffrer un objet JSON
     */
    encryptObject(obj) {
        return this.encrypt(JSON.stringify(obj));
    }
    
    /**
     * Déchiffrer un objet JSON
     */
    decryptObject(encryptedText) {
        const decrypted = this.decrypt(encryptedText);
        return decrypted ? JSON.parse(decrypted) : null;
    }
    
    /**
     * Générer un token sécurisé aléatoire
     */
    generateSecureToken(length = 32) {
        return crypto.randomBytes(length).toString('hex');
    }
    
    /**
     * Hasher une donnée (one-way, non réversible)
     */
    hash(data) {
        return crypto.createHash('sha256').update(data).digest('hex');
    }
    
    /**
     * Vérifier si une donnée correspond à un hash
     */
    verifyHash(data, hash) {
        return this.hash(data) === hash;
    }
}

module.exports = new EncryptionService();