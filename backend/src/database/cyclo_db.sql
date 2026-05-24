-- ============================================
-- TASRACYCLEMENS - SCHÉMA COMPLET DE BASE DE DONNÉES
-- Version : 1.0.0
-- Date : 2026-05-18
-- SGBD : MySQL 8.0+
-- Compatible avec : cyclo_db
-- ============================================

-- Création de la base de données
CREATE DATABASE IF NOT EXISTS cyclo_db 
    CHARACTER SET utf8mb4 
    COLLATE utf8mb4_unicode_ci;

USE cyclo_db;

-- ============================================
-- 1. TABLE: users (Utilisateurs)
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY COMMENT 'UUID v4',
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) COMMENT 'Hash bcrypt',
    name VARCHAR(100),
    age INT COMMENT 'Âge calculé ou saisi',
    objective ENUM('TRACKING', 'CONCEPTION', 'PREGNANCY') DEFAULT 'TRACKING' COMMENT 'Objectif principal',
    avg_cycle_length INT DEFAULT 28 COMMENT 'Durée moyenne du cycle (défaut 28j)',
    avg_period_length INT DEFAULT 5 COMMENT 'Durée moyenne des règles (défaut 5j)',
    notification_enabled BOOLEAN DEFAULT TRUE COMMENT 'Notifications activées',
    theme ENUM('LIGHT', 'DARK') DEFAULT 'LIGHT' COMMENT 'Thème de l''application',
    language VARCHAR(10) DEFAULT 'fr' COMMENT 'Langue préférée (fr, en, ar)',
    email_verified BOOLEAN DEFAULT FALSE COMMENT 'Email vérifié',
    firebase_uid VARCHAR(128) COMMENT 'UID Firebase Auth',
    device_token VARCHAR(500) COMMENT 'Token FCM pour notifications push',
    phone_number VARCHAR(20) COMMENT 'Numéro de téléphone',
    last_login DATETIME COMMENT 'Dernière connexion',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at DATETIME NULL COMMENT 'Soft delete (RGPD)',
    INDEX idx_users_email (email),
    INDEX idx_users_objective (objective),
    INDEX idx_users_deleted (deleted_at),
    INDEX idx_users_firebase (firebase_uid)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Utilisateurs de l''application';

-- ============================================
-- 2. TABLE: refresh_tokens (Tokens JWT)
-- ============================================
CREATE TABLE IF NOT EXISTS refresh_tokens (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    token VARCHAR(500) NOT NULL UNIQUE,
    expires_at DATETIME NOT NULL,
    revoked BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_refresh_tokens_user (user_id),
    INDEX idx_refresh_tokens_token (token)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tokens de rafraîchissement JWT';

-- ============================================
-- 3. TABLE: password_resets (Réinitialisation MDP)
-- ============================================
CREATE TABLE IF NOT EXISTS password_resets (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    token VARCHAR(500) NOT NULL UNIQUE,
    expires_at DATETIME NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_password_resets_user (user_id),
    INDEX idx_password_resets_token (token)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tokens de réinitialisation de mot de passe';

-- ============================================
-- 4. TABLE: onboarding_answers (Questionnaire initial)
-- ============================================
CREATE TABLE IF NOT EXISTS onboarding_answers (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL UNIQUE,
    typical_cycle_length INT COMMENT 'Durée typique du cycle',
    typical_period_length INT COMMENT 'Durée typique des règles',
    last_period_start DATE COMMENT 'Date des dernières règles',
    contraception_method ENUM('NONE', 'PILL', 'IUD', 'IMPLANT', 'CONDOM', 'OTHER') DEFAULT 'NONE',
    common_symptoms JSON COMMENT 'Symptômes fréquents (format JSON)',
    tracking_reason ENUM('PERSONAL', 'CONCEPTION', 'HEALTH', 'IRREGULAR_CYCLE', 'OTHER') DEFAULT 'PERSONAL',
    has_pcos BOOLEAN DEFAULT FALSE COMMENT 'Syndrome des ovaires polykystiques',
    has_endometriosis BOOLEAN DEFAULT FALSE COMMENT 'Endométriose',
    current_medications TEXT COMMENT 'Médicaments actuels',
    completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Questionnaire d''onboarding';

-- ============================================
-- 5. TABLE: cycles (Cycles menstruels)
-- ============================================
CREATE TABLE IF NOT EXISTS cycles (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    start_date DATE NOT NULL COMMENT 'Date de début des règles',
    end_date DATE COMMENT 'Date de fin des règles',
    cycle_length INT COMMENT 'Durée totale du cycle en jours',
    period_length INT COMMENT 'Durée des règles en jours',
    status ENUM('IN_PROGRESS', 'COMPLETED', 'CANCELLED') DEFAULT 'IN_PROGRESS',
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_cycles_user (user_id),
    INDEX idx_cycles_dates (start_date, end_date),
    INDEX idx_cycles_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Cycles menstruels';

-- ============================================
-- 6. TABLE: symptoms (Symptômes disponibles)
-- ============================================
CREATE TABLE IF NOT EXISTS symptoms (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category ENUM('PHYSICAL', 'EMOTIONAL', 'VAGINAL_DISCHARGE', 'DIGESTIVE', 'SKIN', 'ENERGY', 'OTHER') NOT NULL,
    icon_name VARCHAR(50) COMMENT 'Nom icône (Material Icons)',
    description TEXT,
    is_common BOOLEAN DEFAULT FALSE COMMENT 'Symptôme fréquent',
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_symptoms_category (category),
    INDEX idx_symptoms_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Catalogue des symptômes';

-- ============================================
-- 7. TABLE: daily_logs (Journal quotidien)
-- ============================================
CREATE TABLE IF NOT EXISTS daily_logs (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    cycle_id VARCHAR(36) COMMENT 'Cycle associé',
    log_date DATE NOT NULL,
    period_flow ENUM('NONE', 'SPOTTING', 'LIGHT', 'MEDIUM', 'HEAVY') DEFAULT 'NONE',
    weight DECIMAL(5,2) COMMENT 'Poids en kg',
    temperature DECIMAL(4,2) COMMENT 'Température basale en °C',
    sleep_quality ENUM('POOR', 'FAIR', 'GOOD', 'EXCELLENT'),
    sleep_hours DECIMAL(3,1) COMMENT 'Heures de sommeil',
    sexual_activity ENUM('NONE', 'PROTECTED', 'UNPROTECTED'),
    pill_taken BOOLEAN DEFAULT FALSE COMMENT 'Pilule prise',
    medication_notes TEXT COMMENT 'Notes sur médicaments',
    ovulation_test ENUM('NEGATIVE', 'POSITIVE', 'INDETERMINATE') COMMENT 'Test d''ovulation',
    pregnancy_test ENUM('NEGATIVE', 'POSITIVE', 'INDETERMINATE') COMMENT 'Test de grossesse',
    notes TEXT COMMENT 'Notes personnelles',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (cycle_id) REFERENCES cycles(id) ON DELETE SET NULL,
    UNIQUE KEY unique_user_date (user_id, log_date),
    INDEX idx_daily_logs_date (log_date),
    INDEX idx_daily_logs_cycle (cycle_id),
    INDEX idx_daily_logs_flow (period_flow)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Journal quotidien';

-- ============================================
-- 8. TABLE: daily_symptoms (Symptômes du journal)
-- ============================================
CREATE TABLE IF NOT EXISTS daily_symptoms (
    id VARCHAR(36) PRIMARY KEY,
    daily_log_id VARCHAR(36) NOT NULL,
    symptom_id VARCHAR(36) NOT NULL,
    intensity ENUM('MILD', 'MODERATE', 'SEVERE') DEFAULT 'MODERATE',
    notes TEXT,
    time_of_day ENUM('MORNING', 'AFTERNOON', 'EVENING', 'NIGHT') COMMENT 'Moment de la journée',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (daily_log_id) REFERENCES daily_logs(id) ON DELETE CASCADE,
    FOREIGN KEY (symptom_id) REFERENCES symptoms(id) ON DELETE CASCADE,
    UNIQUE KEY unique_log_symptom (daily_log_id, symptom_id),
    INDEX idx_daily_symptoms_intensity (intensity),
    INDEX idx_daily_symptoms_symptom (symptom_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Symptômes enregistrés par jour';

-- ============================================
-- 9. TABLE: predictions (Prédictions)
-- ============================================
CREATE TABLE IF NOT EXISTS predictions (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    predicted_period_start DATE COMMENT 'Prochaines règles (début)',
    predicted_period_end DATE COMMENT 'Prochaines règles (fin)',
    predicted_ovulation_date DATE COMMENT 'Date d''ovulation estimée',
    fertile_window_start DATE COMMENT 'Début fenêtre fertile',
    fertile_window_end DATE COMMENT 'Fin fenêtre fertile',
    confidence_score DECIMAL(3,2) COMMENT 'Score de confiance (0.00 à 1.00)',
    based_on_cycles INT COMMENT 'Nombre de cycles utilisés',
    algorithm_version VARCHAR(20) DEFAULT '1.0.0',
    is_active BOOLEAN DEFAULT TRUE,
    calculated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_predictions_user_active (user_id, is_active),
    INDEX idx_predictions_dates (predicted_period_start, predicted_ovulation_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Prédictions de cycle';

-- ============================================
-- 10. TABLE: notifications (Configuration notifications)
-- ============================================
CREATE TABLE IF NOT EXISTS notifications (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    type ENUM('PERIOD_PREDICTION', 'OVULATION', 'PILL_REMINDER', 'FERTILE_WINDOW', 'DAILY_TIP', 'CUSTOM') NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT,
    days_before INT DEFAULT 0 COMMENT 'Jours avant l''événement',
    reminder_time TIME COMMENT 'Heure du rappel',
    is_enabled BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_notifications_user (user_id, type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Configuration des notifications';

-- ============================================
-- 11. TABLE: notification_logs (Historique notifications)
-- ============================================
CREATE TABLE IF NOT EXISTS notification_logs (
    id VARCHAR(36) PRIMARY KEY,
    notification_id VARCHAR(36) COMMENT 'Notification configurée',
    user_id VARCHAR(36) NOT NULL,
    type VARCHAR(50) COMMENT 'Type de notification',
    title VARCHAR(255) NOT NULL,
    message TEXT,
    sent_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    read_at DATETIME COMMENT 'Date de lecture',
    clicked BOOLEAN DEFAULT FALSE COMMENT 'L''utilisateur a cliqué',
    FOREIGN KEY (notification_id) REFERENCES notifications(id) ON DELETE SET NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_notification_logs_user_date (user_id, sent_at),
    INDEX idx_notification_logs_read (read_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Historique des notifications envoyées';

-- ============================================
-- 12. TABLE: reminders (Rappels programmés)
-- ============================================
CREATE TABLE IF NOT EXISTS reminders (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    title VARCHAR(200) NOT NULL,
    type ENUM('period', 'ovulation', 'fertile_window', 'contraceptive_pill', 'medication', 'drink_water', 'exercise', 'custom') NOT NULL,
    reminder_time TIME NOT NULL COMMENT 'Heure du rappel (HH:MM)',
    days_before INT DEFAULT 0 COMMENT 'Jours avant l''événement',
    recurrence ENUM('once', 'daily', 'weekly', 'monthly', 'cycle_dependent') DEFAULT 'once',
    is_active BOOLEAN DEFAULT TRUE,
    last_sent_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_reminders_user_active (user_id, is_active),
    INDEX idx_reminders_time (reminder_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Rappels programmés';

-- ============================================
-- 13. TABLE: articles (Articles éducatifs)
-- ============================================
CREATE TABLE IF NOT EXISTS articles (
    id VARCHAR(36) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE COMMENT 'URL friendly',
    summary TEXT COMMENT 'Résumé',
    content TEXT NOT NULL COMMENT 'Contenu complet',
    category ENUM('CYCLE', 'OVULATION', 'PMS', 'PREGNANCY', 'CONTRACEPTION', 'HEALTH', 'WELLNESS', 'GENERAL') NOT NULL,
    phase_related ENUM('ALL', 'MENSTRUAL', 'FOLLICULAR', 'OVULATION', 'LUTEAL') DEFAULT 'ALL',
    image_url VARCHAR(500),
    author VARCHAR(100) DEFAULT 'TasraCycleMens',
    reading_time INT COMMENT 'Temps de lecture en minutes',
    difficulty ENUM('BEGINNER', 'INTERMEDIATE', 'ADVANCED') DEFAULT 'BEGINNER',
    is_featured BOOLEAN DEFAULT FALSE COMMENT 'Article mis en avant',
    is_published BOOLEAN DEFAULT FALSE,
    published_at DATETIME,
    view_count INT DEFAULT 0,
    tags VARCHAR(500) COMMENT 'Tags séparés par virgules',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_articles_category (category),
    INDEX idx_articles_phase (phase_related),
    INDEX idx_articles_published (is_published, published_at),
    INDEX idx_articles_featured (is_featured),
    FULLTEXT INDEX ft_articles (title, summary, content)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Articles éducatifs';

-- ============================================
-- 14. TABLE: user_article_views (Articles vus/sauvegardés)
-- ============================================
CREATE TABLE IF NOT EXISTS user_article_views (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    article_id VARCHAR(36) NOT NULL,
    viewed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    time_spent INT DEFAULT 0 COMMENT 'Temps passé en secondes',
    is_saved BOOLEAN DEFAULT FALSE COMMENT 'Article sauvegardé en favori',
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_article (user_id, article_id),
    INDEX idx_article_views_date (viewed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Articles consultés par utilisateur';

-- ============================================
-- 15. TABLE: daily_tips (Astuces quotidiennes)
-- ============================================
CREATE TABLE IF NOT EXISTS daily_tips (
    id VARCHAR(36) PRIMARY KEY,
    content TEXT NOT NULL COMMENT 'Astuce (anglais)',
    content_fr TEXT NOT NULL COMMENT 'Astuce (français)',
    category ENUM('nutrition', 'exercise', 'mental_health', 'cycle_tip', 'self_care', 'sleep', 'motivation') NOT NULL,
    cycle_phase ENUM('ALL', 'MENSTRUAL', 'FOLLICULAR', 'OVULATION', 'LUTEAL') DEFAULT 'ALL',
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_tips_category (category),
    INDEX idx_tips_phase (cycle_phase)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Astuces quotidiennes';

-- ============================================
-- 16. TABLE: contraception_methods (Méthodes contraceptives)
-- ============================================
CREATE TABLE IF NOT EXISTS contraception_methods (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    name_fr VARCHAR(150) NOT NULL,
    type ENUM('pill', 'iud', 'implant', 'injection', 'patch', 'ring', 'barrier', 'natural', 'none') DEFAULT 'none',
    icon VARCHAR(50),
    description TEXT,
    effectiveness_rate DECIMAL(4,2) COMMENT 'Taux d''efficacité en %',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_contraception_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Méthodes contraceptives';

-- ============================================
-- 17. TABLE: user_contraception (Contraception utilisateur)
-- ============================================
CREATE TABLE IF NOT EXISTS user_contraception (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    method_id VARCHAR(36) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE,
    is_active BOOLEAN DEFAULT TRUE,
    reminder_time TIME COMMENT 'Heure rappel pilule',
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (method_id) REFERENCES contraception_methods(id) ON DELETE CASCADE,
    INDEX idx_user_contraception_active (user_id, is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Contraception des utilisatrices';

-- ============================================
-- 18. TABLE: pregnancy_tests (Tests de grossesse)
-- ============================================
CREATE TABLE IF NOT EXISTS pregnancy_tests (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    test_date DATE NOT NULL,
    result ENUM('POSITIVE', 'NEGATIVE', 'INDETERMINATE') NOT NULL,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_pregnancy_tests_user (user_id),
    INDEX idx_pregnancy_tests_date (test_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tests de grossesse';

-- ============================================
-- 19. TABLE: pregnancy_logs (Suivi grossesse)
-- ============================================
CREATE TABLE IF NOT EXISTS pregnancy_logs (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    pregnancy_start_date DATE NOT NULL COMMENT 'Date de début de grossesse',
    due_date DATE COMMENT 'Date prévue d''accouchement',
    current_week INT COMMENT 'Semaine de grossesse actuelle',
    status ENUM('ONGOING', 'COMPLETED', 'MISCARRIAGE', 'TERMINATED') DEFAULT 'ONGOING',
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_pregnancy_logs_user (user_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Suivi de grossesse';

-- ============================================
-- 20. TABLE: user_goals (Objectifs santé)
-- ============================================
CREATE TABLE IF NOT EXISTS user_goals (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    goal_type ENUM('weight', 'exercise', 'water_intake', 'sleep', 'mood_tracking', 'cycle_regularity', 'symptom_management') NOT NULL,
    target_value DECIMAL(8,2) COMMENT 'Valeur cible',
    current_value DECIMAL(8,2) COMMENT 'Valeur actuelle',
    start_date DATE NOT NULL,
    target_date DATE COMMENT 'Date cible',
    is_achieved BOOLEAN DEFAULT FALSE,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_goals_user (user_id, is_achieved),
    INDEX idx_goals_type (goal_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Objectifs santé';

-- ============================================
-- 21. TABLE: health_metrics (Métriques santé)
-- ============================================
CREATE TABLE IF NOT EXISTS health_metrics (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    metric_date DATE NOT NULL,
    blood_pressure_systolic INT COMMENT 'Tension systolique',
    blood_pressure_diastolic INT COMMENT 'Tension diastolique',
    heart_rate INT COMMENT 'Fréquence cardiaque (bpm)',
    steps_count INT COMMENT 'Nombre de pas',
    calories_burned INT COMMENT 'Calories brûlées',
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_metric_date (user_id, metric_date),
    INDEX idx_health_metrics_date (metric_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Métriques de santé';

-- ============================================
-- 22. TABLE: sharing (Partage avec partenaire/médecin)
-- ============================================
CREATE TABLE IF NOT EXISTS sharing (
    id VARCHAR(36) PRIMARY KEY,
    owner_id VARCHAR(36) NOT NULL COMMENT 'Propriétaire des données',
    shared_with_email VARCHAR(255) NOT NULL COMMENT 'Email du destinataire',
    shared_with_user_id VARCHAR(36) COMMENT 'ID du destinataire (si inscrit)',
    access_type ENUM('DOCTOR', 'PARTNER', 'PARENT', 'FRIEND') NOT NULL,
    access_level ENUM('READ_ONLY', 'READ_COMMENT') DEFAULT 'READ_ONLY',
    starts_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME COMMENT 'Date d''expiration',
    share_cycles BOOLEAN DEFAULT TRUE,
    share_symptoms BOOLEAN DEFAULT TRUE,
    share_temperature BOOLEAN DEFAULT FALSE,
    share_notes BOOLEAN DEFAULT FALSE,
    invite_token VARCHAR(255) COMMENT 'Token d''invitation',
    status ENUM('PENDING', 'ACCEPTED', 'REVOKED') DEFAULT 'PENDING',
    accepted_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (shared_with_user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_sharing_owner (owner_id),
    INDEX idx_sharing_shared_with (shared_with_email),
    INDEX idx_sharing_status (status),
    INDEX idx_sharing_token (invite_token)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Partage de données';

-- ============================================
-- 23. TABLE: sharing_comments (Commentaires sur partage)
-- ============================================
CREATE TABLE IF NOT EXISTS sharing_comments (
    id VARCHAR(36) PRIMARY KEY,
    sharing_id VARCHAR(36) NOT NULL,
    author_id VARCHAR(36) NOT NULL COMMENT 'Auteur du commentaire',
    comment TEXT NOT NULL,
    comment_date DATE COMMENT 'Date concernée par le commentaire',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (sharing_id) REFERENCES sharing(id) ON DELETE CASCADE,
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_sharing_comments (sharing_id, comment_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Commentaires sur données partagées';

-- ============================================
-- 24. TABLE: medications (Médicaments)
-- ============================================
CREATE TABLE IF NOT EXISTS medications (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    name_fr VARCHAR(150),
    type ENUM('pain_relief', 'hormonal', 'supplement', 'other') DEFAULT 'other',
    description TEXT,
    dosage_info TEXT COMMENT 'Informations de dosage',
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_medications_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Catalogue de médicaments';

-- ============================================
-- 25. TABLE: log_medications (Médicaments pris)
-- ============================================
CREATE TABLE IF NOT EXISTS log_medications (
    id VARCHAR(36) PRIMARY KEY,
    daily_log_id VARCHAR(36) NOT NULL,
    medication_id VARCHAR(36) NOT NULL,
    dosage_taken VARCHAR(100) COMMENT 'Dosage pris',
    taken_at TIME COMMENT 'Heure de prise',
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (daily_log_id) REFERENCES daily_logs(id) ON DELETE CASCADE,
    FOREIGN KEY (medication_id) REFERENCES medications(id) ON DELETE CASCADE,
    INDEX idx_log_medications_log (daily_log_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Médicaments pris par jour';

-- ============================================
-- 26. TABLE: period_products (Produits menstruels)
-- ============================================
CREATE TABLE IF NOT EXISTS period_products (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    name_fr VARCHAR(150) NOT NULL,
    type ENUM('pad', 'tampon', 'menstrual_cup', 'period_panty', 'liner', 'other') NOT NULL,
    absorbency_level ENUM('light', 'regular', 'super', 'super_plus', 'overnight'),
    icon VARCHAR(50),
    description TEXT,
    is_eco_friendly BOOLEAN DEFAULT FALSE COMMENT 'Produit écologique',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_products_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Produits menstruels';

-- ============================================
-- 27. TABLE: log_period_products (Produits utilisés)
-- ============================================
CREATE TABLE IF NOT EXISTS log_period_products (
    id VARCHAR(36) PRIMARY KEY,
    daily_log_id VARCHAR(36) NOT NULL,
    product_id VARCHAR(36) NOT NULL,
    quantity INT DEFAULT 1,
    changed_at TIME COMMENT 'Heure de changement',
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (daily_log_id) REFERENCES daily_logs(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES period_products(id) ON DELETE CASCADE,
    INDEX idx_log_products_log (daily_log_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Produits menstruels utilisés';

-- ============================================
-- 28. TABLE: moods_history (Historique humeurs)
-- ============================================
CREATE TABLE IF NOT EXISTS moods_history (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    mood_date DATE NOT NULL,
    mood_time TIME,
    mood_level INT COMMENT 'Niveau d''humeur (1-10)',
    mood_type ENUM('HAPPY', 'CALM', 'NEUTRAL', 'IRRITATED', 'SAD', 'ANXIOUS', 'ENERGETIC', 'TIRED', 'STRESSED', 'EXCITED') NOT NULL,
    trigger_factor VARCHAR(255) COMMENT 'Facteur déclencheur',
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_moods_user_date (user_id, mood_date),
    INDEX idx_moods_type (mood_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Historique détaillé des humeurs';

-- ============================================
-- 29. TABLE: app_settings (Paramètres application)
-- ============================================
CREATE TABLE IF NOT EXISTS app_settings (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    setting_key VARCHAR(100) NOT NULL,
    setting_value TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_setting (user_id, setting_key),
    INDEX idx_settings_key (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Paramètres personnalisés';

-- ============================================
-- 30. TABLE: user_achievements (Badges)
-- ============================================
CREATE TABLE IF NOT EXISTS user_achievements (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    achievement_type ENUM('FIRST_LOG', 'STREAK_7', 'STREAK_30', 'STREAK_100', 'PERFECT_CYCLE', 'SYMPTOM_EXPERT', 'ARTICLE_READER') NOT NULL,
    achieved_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_achievement (user_id, achievement_type),
    INDEX idx_achievements_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Badges et récompenses';

-- ============================================
-- 31. TABLE: data_exports (Exports de données)
-- ============================================
CREATE TABLE IF NOT EXISTS data_exports (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    format ENUM('PDF', 'CSV', 'JSON') NOT NULL,
    date_range_start DATE,
    date_range_end DATE,
    file_url VARCHAR(500) COMMENT 'Chemin du fichier',
    file_size BIGINT COMMENT 'Taille en octets',
    status ENUM('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED') DEFAULT 'PENDING',
    error_message TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_exports_user_date (user_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Exports de données';

-- ============================================
-- 32. TABLE: audit_logs (Logs d'audit)
-- ============================================
CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) COMMENT 'Utilisateur concerné',
    action VARCHAR(100) NOT NULL COMMENT 'Action effectuée',
    entity_type VARCHAR(50) COMMENT 'Type d''entité (user, cycle, etc.)',
    entity_id VARCHAR(36) COMMENT 'ID de l''entité',
    old_values JSON COMMENT 'Anciennes valeurs',
    new_values JSON COMMENT 'Nouvelles valeurs',
    ip_address VARCHAR(45) COMMENT 'Adresse IP',
    user_agent TEXT COMMENT 'Navigateur/App',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_audit_user (user_id),
    INDEX idx_audit_action (action),
    INDEX idx_audit_date (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Logs d''audit (RGPD)';

-- ============================================
-- 33. TABLE: exercise_logs (Activité physique)
-- ============================================
CREATE TABLE IF NOT EXISTS exercise_logs (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    exercise_date DATE NOT NULL,
    type VARCHAR(100) COMMENT 'Type d''exercice',
    duration_minutes INT COMMENT 'Durée en minutes',
    intensity ENUM('LOW', 'MODERATE', 'HIGH') DEFAULT 'MODERATE',
    calories_burned INT,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_exercise_user_date (user_id, exercise_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Activité physique';

-- ============================================
-- 34. TABLE: water_intake (Hydratation)
-- ============================================
CREATE TABLE IF NOT EXISTS water_intake (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    intake_date DATE NOT NULL,
    amount_ml INT NOT NULL COMMENT 'Quantité en ml',
    intake_time TIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_water_user_date (user_id, intake_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Suivi hydratation';

-- ============================================
-- 35. TABLE: personal_notes (Notes personnelles)
-- ============================================
CREATE TABLE IF NOT EXISTS personal_notes (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT,
    tags VARCHAR(500) COMMENT 'Tags séparés par virgules',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_notes_user (user_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Notes personnelles';

-- ============================================
-- VUES (VIEWS)
-- ============================================

-- Vue: Dashboard utilisateur
CREATE OR REPLACE VIEW v_user_dashboard AS
SELECT 
    u.id AS user_id,
    u.name,
    u.objective,
    u.avg_cycle_length,
    u.avg_period_length,
    c.id AS current_cycle_id,
    c.start_date AS current_cycle_start,
    c.status AS current_cycle_status,
    DATEDIFF(CURDATE(), c.start_date) AS current_cycle_day,
    p.predicted_period_start,
    p.predicted_period_end,
    p.predicted_ovulation_date,
    p.fertile_window_start,
    p.fertile_window_end,
    p.confidence_score,
    CASE 
        WHEN DATEDIFF(CURDATE(), c.start_date) BETWEEN 1 AND 5 THEN 'MENSTRUAL'
        WHEN DATEDIFF(CURDATE(), c.start_date) BETWEEN 6 AND 13 THEN 'FOLLICULAR'
        WHEN DATEDIFF(CURDATE(), c.start_date) BETWEEN 14 AND 15 THEN 'OVULATION'
        WHEN DATEDIFF(CURDATE(), c.start_date) BETWEEN 16 AND 28 THEN 'LUTEAL'
        ELSE 'UNKNOWN'
    END AS current_phase
FROM users u
LEFT JOIN cycles c ON u.id = c.user_id AND c.status = 'IN_PROGRESS'
LEFT JOIN predictions p ON u.id = p.user_id AND p.is_active = TRUE
WHERE u.deleted_at IS NULL;

-- Vue: Statistiques utilisateur
CREATE OR REPLACE VIEW v_user_statistics AS
SELECT 
    u.id AS user_id,
    u.name,
    COUNT(DISTINCT c.id) AS total_cycles,
    ROUND(AVG(c.cycle_length), 1) AS avg_cycle_length,
    ROUND(AVG(c.period_length), 1) AS avg_period_length,
    COUNT(DISTINCT dl.id) AS total_daily_logs,
    COUNT(DISTINCT ds.id) AS total_symptoms_logged,
    MAX(dl.log_date) AS last_log_date,
    (SELECT COUNT(*) FROM user_achievements ua WHERE ua.user_id = u.id) AS achievements_count
FROM users u
LEFT JOIN cycles c ON u.id = c.user_id
LEFT JOIN daily_logs dl ON u.id = dl.user_id
LEFT JOIN daily_symptoms ds ON dl.id = ds.daily_log_id
WHERE u.deleted_at IS NULL
GROUP BY u.id, u.name;

-- ============================================
-- PROCÉDURES STOCKÉES
-- ============================================

DELIMITER //

-- Procédure: Calculer les prédictions pour un utilisateur
CREATE OR REPLACE PROCEDURE sp_calculate_predictions(IN p_user_id VARCHAR(36))
BEGIN
    DECLARE v_avg_cycle_length INT DEFAULT 28;
    DECLARE v_avg_period_length INT DEFAULT 5;
    DECLARE v_last_period_date DATE;
    DECLARE v_cycle_count INT DEFAULT 0;
    
    -- Récupérer les moyennes des 3 derniers cycles complétés
    SELECT ROUND(AVG(cycle_length)), ROUND(AVG(period_length)), COUNT(*)
    INTO v_avg_cycle_length, v_avg_period_length, v_cycle_count
    FROM cycles
    WHERE user_id = p_user_id AND status = 'COMPLETED' AND cycle_length IS NOT NULL
    ORDER BY start_date DESC
    LIMIT 3;
    
    -- Si pas assez de données, utiliser les valeurs par défaut de l'utilisateur
    IF v_avg_cycle_length IS NULL THEN
        SELECT avg_cycle_length, avg_period_length 
        INTO v_avg_cycle_length, v_avg_period_length
        FROM users WHERE id = p_user_id;
    END IF;
    
    -- Récupérer la dernière date de règles
    SELECT MAX(log_date) INTO v_last_period_date
    FROM daily_logs
    WHERE user_id = p_user_id AND period_flow IN ('LIGHT', 'MEDIUM', 'HEAVY');
    
    -- Si pas de log, prendre le dernier cycle
    IF v_last_period_date IS NULL THEN
        SELECT start_date INTO v_last_period_date
        FROM cycles
        WHERE user_id = p_user_id
        ORDER BY start_date DESC
        LIMIT 1;
    END IF;
    
    -- Créer la prédiction
    IF v_last_period_date IS NOT NULL THEN
        -- Désactiver les anciennes prédictions
        UPDATE predictions SET is_active = FALSE WHERE user_id = p_user_id AND is_active = TRUE;
        
        -- Insérer la nouvelle prédiction
        INSERT INTO predictions (
            id, user_id,
            predicted_period_start, predicted_period_end,
            predicted_ovulation_date,
            fertile_window_start, fertile_window_end,
            confidence_score, based_on_cycles, algorithm_version
        ) VALUES (
            UUID(), p_user_id,
            DATE_ADD(v_last_period_date, INTERVAL v_avg_cycle_length DAY),
            DATE_ADD(DATE_ADD(v_last_period_date, INTERVAL v_avg_cycle_length DAY), INTERVAL v_avg_period_length DAY),
            DATE_ADD(DATE_ADD(v_last_period_date, INTERVAL v_avg_cycle_length DAY), INTERVAL -14 DAY),
            DATE_ADD(DATE_ADD(v_last_period_date, INTERVAL v_avg_cycle_length DAY), INTERVAL -19 DAY),
            DATE_ADD(DATE_ADD(v_last_period_date, INTERVAL v_avg_cycle_length DAY), INTERVAL -12 DAY),
            LEAST(v_cycle_count / 3, 1.00),
            v_cycle_count,
            '1.0.0'
        );
    END IF;
END//

-- Procédure: Obtenir la fenêtre fertile
CREATE OR REPLACE PROCEDURE sp_get_fertile_window(IN p_user_id VARCHAR(36))
BEGIN
    DECLARE v_predicted_period DATE;
    DECLARE v_ovulation DATE;
    
    SELECT predicted_period_start INTO v_predicted_period
    FROM predictions
    WHERE user_id = p_user_id AND is_active = TRUE
    ORDER BY calculated_at DESC LIMIT 1;
    
    IF v_predicted_period IS NOT NULL THEN
        SET v_ovulation = DATE_SUB(v_predicted_period, INTERVAL 14 DAY);
        
        SELECT 
            DATE_SUB(v_ovulation, INTERVAL 5 DAY) AS fertile_window_start,
            v_ovulation AS ovulation_date,
            DATE_ADD(v_ovulation, INTERVAL 1 DAY) AS fertile_window_end,
            v_predicted_period AS next_period_date;
    END IF;
END//

DELIMITER ;

-- ============================================
-- DONNÉES INITIALES (SEEDS)
-- ============================================

-- Symptômes par défaut
INSERT INTO symptoms (id, name, category, icon_name, sort_order, is_common) VALUES
(UUID(), 'Crampes abdominales', 'PHYSICAL', 'cramps', 1, TRUE),
(UUID(), 'Seins sensibles', 'PHYSICAL', 'breast-tenderness', 2, TRUE),
(UUID(), 'Maux de tête', 'PHYSICAL', 'headache', 3, TRUE),
(UUID(), 'Douleurs lombaires', 'PHYSICAL', 'back-pain', 4, TRUE),
(UUID(), 'Fatigue', 'ENERGY', 'fatigue', 5, TRUE),
(UUID(), 'Acné', 'SKIN', 'acne', 6, TRUE),
(UUID(), 'Humeur triste', 'EMOTIONAL', 'sad-mood', 10, TRUE),
(UUID(), 'Irritabilité', 'EMOTIONAL', 'irritability', 11, TRUE),
(UUID(), 'Anxiété', 'EMOTIONAL', 'anxiety', 12, TRUE),
(UUID(), 'Baisse de motivation', 'EMOTIONAL', 'low-motivation', 13, FALSE),
(UUID(), 'Hypersensibilité', 'EMOTIONAL', 'hypersensitivity', 14, FALSE),
(UUID(), 'Pertes collantes', 'VAGINAL_DISCHARGE', 'sticky-discharge', 20, TRUE),
(UUID(), 'Pertes crémeuses', 'VAGINAL_DISCHARGE', 'creamy-discharge', 21, TRUE),
(UUID(), 'Pertes blanc d''œuf', 'VAGINAL_DISCHARGE', 'egg-white-discharge', 22, TRUE),
(UUID(), 'Pertes aqueuses', 'VAGINAL_DISCHARGE', 'watery-discharge', 23, FALSE),
(UUID(), 'Ballonnements', 'DIGESTIVE', 'bloating', 30, TRUE),
(UUID(), 'Nausées', 'DIGESTIVE', 'nausea', 31, TRUE),
(UUID(), 'Constipation', 'DIGESTIVE', 'constipation', 32, FALSE),
(UUID(), 'Diarrhée', 'DIGESTIVE', 'diarrhea', 33, FALSE),
(UUID(), 'Énergie élevée', 'ENERGY', 'high-energy', 40, FALSE),
(UUID(), 'Libido élevée', 'ENERGY', 'high-libido', 41, FALSE),
(UUID(), 'Libido basse', 'ENERGY', 'low-libido', 42, FALSE);

-- Articles par défaut
INSERT INTO articles (id, title, slug, summary, content, category, phase_related, reading_time, difficulty, is_published, published_at) VALUES
(UUID(), 'Comprendre votre cycle menstruel', 'comprendre-cycle-menstruel', 'Guide complet des phases du cycle menstruel', 'Contenu détaillé sur les 4 phases du cycle...', 'CYCLE', 'ALL', 5, 'BEGINNER', TRUE, NOW()),
(UUID(), 'La phase lutéale expliquée', 'phase-luteale-expliquee', 'Comprendre la phase lutéale et ses symptômes', 'Contenu détaillé sur la phase lutéale...', 'CYCLE', 'LUTEAL', 4, 'INTERMEDIATE', TRUE, NOW()),
(UUID(), 'Les signes de l''ovulation', 'signes-ovulation', 'Reconnaître les signes naturels de l''ovulation', 'Contenu détaillé sur les signes d''ovulation...', 'OVULATION', 'OVULATION', 6, 'BEGINNER', TRUE, NOW()),
(UUID(), 'Gérer le SPM naturellement', 'gerer-spm-naturellement', 'Solutions naturelles pour soulager le SPM', 'Contenu détaillé sur la gestion du SPM...', 'PMS', 'LUTEAL', 7, 'INTERMEDIATE', TRUE, NOW());

-- Méthodes contraceptives
INSERT INTO contraception_methods (id, name, name_fr, type, icon, effectiveness_rate) VALUES
(UUID(), 'Combined Pill', 'Pilule Combinée', 'pill', '💊', 99.70),
(UUID(), 'Mini Pill', 'Pilule Progestative', 'pill', '💊', 99.00),
(UUID(), 'Copper IUD', 'DIU Cuivre', 'iud', '🔧', 99.20),
(UUID(), 'Hormonal IUD', 'DIU Hormonal', 'iud', '🔧', 99.80),
(UUID(), 'Contraceptive Implant', 'Implant Contraceptif', 'implant', '💉', 99.95),
(UUID(), 'Male Condom', 'Préservatif Masculin', 'barrier', '🔴', 98.00),
(UUID(), 'Natural Family Planning', 'Planification Familiale Naturelle', 'natural', '📅', 76.00),
(UUID(), 'No Method', 'Aucune Méthode', 'none', '❌', 0.00);

-- Médicaments courants
INSERT INTO medications (id, name, name_fr, type, dosage_info) VALUES
(UUID(), 'Ibuprofen', 'Ibuprofène', 'pain_relief', '200-400mg toutes les 4-6 heures'),
(UUID(), 'Acetaminophen', 'Paracétamol', 'pain_relief', '500-1000mg toutes les 6 heures'),
(UUID(), 'Naproxen', 'Naproxène', 'pain_relief', '220mg toutes les 8-12 heures'),
(UUID(), 'Iron Supplement', 'Supplément de Fer', 'supplement', 'Selon prescription médicale'),
(UUID(), 'Magnesium', 'Magnésium', 'supplement', '200-400mg par jour'),
(UUID(), 'Vitamin B6', 'Vitamine B6', 'supplement', '50-100mg par jour');

-- Produits menstruels
INSERT INTO period_products (id, name, name_fr, type, absorbency_level, is_eco_friendly) VALUES
(UUID(), 'Sanitary Pad Light', 'Serviette Hygiénique Légère', 'pad', 'light', FALSE),
(UUID(), 'Sanitary Pad Regular', 'Serviette Hygiénique Normale', 'pad', 'regular', FALSE),
(UUID(), 'Sanitary Pad Super', 'Serviette Hygiénique Super', 'pad', 'super', FALSE),
(UUID(), 'Tampon Light', 'Tampon Léger', 'tampon', 'light', FALSE),
(UUID(), 'Tampon Regular', 'Tampon Normal', 'tampon', 'regular', FALSE),
(UUID(), 'Menstrual Cup Small', 'Coupe Menstruelle Petite', 'menstrual_cup', 'regular', TRUE),
(UUID(), 'Menstrual Cup Large', 'Coupe Menstruelle Grande', 'menstrual_cup', 'super', TRUE),
(UUID(), 'Period Panty Light', 'Culotte Menstruelle Légère', 'period_panty', 'light', TRUE),
(UUID(), 'Panty Liner', 'Protège-Slip', 'liner', 'light', FALSE);

-- Astuces quotidiennes
INSERT INTO daily_tips (id, content, content_fr, category, cycle_phase, is_active) VALUES
(UUID(), 'Stay hydrated! Drink at least 8 glasses of water.', 'Restez hydratée ! Buvez au moins 8 verres d''eau.', 'nutrition', 'ALL', TRUE),
(UUID(), 'Gentle yoga can help relieve menstrual cramps.', 'Le yoga doux peut aider à soulager les crampes menstruelles.', 'exercise', 'MENSTRUAL', TRUE),
(UUID(), 'Your energy peaks during ovulation - great time for exercise!', 'Votre énergie est au maximum pendant l''ovulation - profitez-en !', 'exercise', 'OVULATION', TRUE),
(UUID(), 'Practice self-care during the luteal phase.', 'Pratiquez l''auto-soin pendant la phase lutéale.', 'self_care', 'LUTEAL', TRUE),
(UUID(), 'Omega-3 fatty acids help reduce inflammation.', 'Les oméga-3 aident à réduire l''inflammation.', 'nutrition', 'ALL', TRUE),
(UUID(), 'Meditation can reduce PMS stress.', 'La méditation peut réduire le stress du SPM.', 'mental_health', 'LUTEAL', TRUE),
(UUID(), 'Aim for 7-8 hours of sleep to regulate hormones.', 'Visez 7-8 heures de sommeil pour réguler vos hormones.', 'sleep', 'ALL', TRUE),
(UUID(), 'Flax seeds help balance hormones during the follicular phase.', 'Les graines de lin aident à équilibrer les hormones.', 'nutrition', 'FOLLICULAR', TRUE);

-- ============================================
-- CRÉATION DE L'UTILISATEUR APPLICATIF
-- ============================================
CREATE USER IF NOT EXISTS 'cyclo_app'@'localhost' IDENTIFIED BY 'Cyclo@2026!Secure';
GRANT SELECT, INSERT, UPDATE, DELETE ON cyclo_db.* TO 'cyclo_app'@'localhost';
GRANT EXECUTE ON cyclo_db.* TO 'cyclo_app'@'localhost';
FLUSH PRIVILEGES;

-- ============================================
-- FIN DU SCRIPT
-- ============================================
SELECT '✅ Base de données TasraCycleMens créée avec succès !' AS message;
SELECT COUNT(*) AS total_tables FROM information_schema.TABLES WHERE TABLE_SCHEMA = 'cyclo_db';