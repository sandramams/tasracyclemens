module.exports = {
    up: `CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(36) PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255),
        name VARCHAR(100),
        age INT,
        objective ENUM('TRACKING','CONCEPTION','PREGNANCY') DEFAULT 'TRACKING',
        avg_cycle_length INT DEFAULT 28,
        avg_period_length INT DEFAULT 5,
        notification_enabled BOOLEAN DEFAULT TRUE,
        theme ENUM('LIGHT','DARK') DEFAULT 'LIGHT',
        language VARCHAR(10) DEFAULT 'fr',
        email_verified BOOLEAN DEFAULT FALSE,
        firebase_uid VARCHAR(128),
        device_token VARCHAR(500),
        phone_number VARCHAR(20),
        last_login DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        deleted_at DATETIME NULL,
        INDEX idx_users_email (email),
        INDEX idx_users_objective (objective)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    down: `DROP TABLE IF EXISTS users`
};
