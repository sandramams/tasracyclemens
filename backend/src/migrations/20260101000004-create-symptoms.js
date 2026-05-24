module.exports = {
    up: `CREATE TABLE IF NOT EXISTS symptoms (
        id VARCHAR(36) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        category ENUM('PHYSICAL','EMOTIONAL','VAGINAL_DISCHARGE','DIGESTIVE','SKIN','ENERGY','OTHER') NOT NULL,
        icon_name VARCHAR(50),
        description TEXT,
        is_common BOOLEAN DEFAULT FALSE,
        is_active BOOLEAN DEFAULT TRUE,
        sort_order INT DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_symptoms_category (category)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    down: `DROP TABLE IF EXISTS symptoms`
};
