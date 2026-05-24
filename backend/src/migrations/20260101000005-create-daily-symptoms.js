module.exports = {
    up: `CREATE TABLE IF NOT EXISTS daily_symptoms (
        id VARCHAR(36) PRIMARY KEY,
        daily_log_id VARCHAR(36) NOT NULL,
        symptom_id VARCHAR(36) NOT NULL,
        intensity ENUM('MILD','MODERATE','SEVERE') DEFAULT 'MODERATE',
        notes TEXT,
        time_of_day ENUM('MORNING','AFTERNOON','EVENING','NIGHT'),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (daily_log_id) REFERENCES daily_logs(id) ON DELETE CASCADE,
        FOREIGN KEY (symptom_id) REFERENCES symptoms(id) ON DELETE CASCADE,
        UNIQUE KEY unique_log_symptom (daily_log_id, symptom_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    down: `DROP TABLE IF EXISTS daily_symptoms`
};
