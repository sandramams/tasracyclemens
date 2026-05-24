module.exports = {
    up: `CREATE TABLE IF NOT EXISTS daily_logs (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL,
        cycle_id VARCHAR(36),
        log_date DATE NOT NULL,
        period_flow ENUM('NONE','SPOTTING','LIGHT','MEDIUM','HEAVY') DEFAULT 'NONE',
        weight DECIMAL(5,2),
        temperature DECIMAL(4,2),
        sleep_quality ENUM('POOR','FAIR','GOOD','EXCELLENT'),
        sleep_hours DECIMAL(3,1),
        sexual_activity ENUM('NONE','PROTECTED','UNPROTECTED'),
        pill_taken BOOLEAN DEFAULT FALSE,
        medication_notes TEXT,
        ovulation_test ENUM('NEGATIVE','POSITIVE','INDETERMINATE'),
        pregnancy_test ENUM('NEGATIVE','POSITIVE','INDETERMINATE'),
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (cycle_id) REFERENCES cycles(id) ON DELETE SET NULL,
        UNIQUE KEY unique_user_date (user_id, log_date),
        INDEX idx_daily_logs_date (log_date)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    down: `DROP TABLE IF EXISTS daily_logs`
};
