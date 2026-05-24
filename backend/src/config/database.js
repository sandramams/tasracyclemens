/**
 * Configuration de la connexion MySQL
 * 
 * RÔLE : Gérer TOUTES les connexions à la base de données cyclo_db
 * 
 * Pourquoi un pool ?
 * - Réutilise les connexions au lieu d'en créer une nouvelle à chaque requête
 * - Limite le nombre de connexions simultanées (max 10)
 * - Gère automatiquement les connexions perdues
 * 
 * Utilisation dans les modèles :
 *   const pool = require('../config/database');
 *   const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [id]);
 */
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
    // Connexion de base
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 3306,
    database: process.env.DB_NAME || 'cyclo_db',
    user: process.env.DB_USER || 'admin',
    password: process.env.DB_PASSWORD || 'admin',
    
    // Gestion du pool
    waitForConnections: true,      // Attendre si toutes les connexions sont utilisées
    connectionLimit: 10,           // Maximum 10 connexions simultanées
    queueLimit: 0,                 // File d'attente illimitée
    enableKeepAlive: true,         // Maintenir les connexions actives
    keepAliveInitialDelay: 0,      // Délai avant premier keep-alive
    
    // Encodage
    charset: 'utf8mb4',           // Support des emojis et caractères spéciaux
    collation: 'utf8mb4_unicode_ci'
});

/**
 * Teste la connexion à la base de données
 * Appelée au démarrage du serveur dans server.js
 * 
 * @returns {boolean} true si la connexion est établie
 */
pool.testConnection = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('✅ MySQL connecté à :', process.env.DB_NAME);
        
        // Afficher les tables disponibles
        const [tables] = await connection.execute('SHOW TABLES');
        console.log('   Tables disponibles :', tables.length);
        
        connection.release();
        return true;
    } catch (error) {
        console.error('❌ MySQL erreur :', error.message);
        console.error('   Vérifiez :');
        console.error('   1. MySQL est démarré (sudo service mysql status)');
        console.error('   2. La base', process.env.DB_NAME, 'existe');
        console.error('   3. Les identifiants sont corrects');
        return false;
    }
};

/**
 * Exécute une requête avec gestion d'erreur améliorée
 * Utile pour le débogage
 */
pool.executeWithLog = async (sql, params = []) => {
    if (process.env.NODE_ENV === 'development') {
        console.log('📝 SQL:', sql.substring(0, 100), params.length ? params : '');
    }
    return pool.execute(sql, params);
};

module.exports = pool;