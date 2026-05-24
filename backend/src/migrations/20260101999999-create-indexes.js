module.exports = {
    up: `
        CREATE INDEX IF NOT EXISTS idx_predictions_user ON predictions(user_id, is_active);
        CREATE INDEX IF NOT EXISTS idx_notifications_user ON notification_logs(user_id, sent_at);
        CREATE INDEX IF NOT EXISTS idx_reminders_user ON reminders(user_id, is_active);
        CREATE INDEX IF NOT EXISTS idx_articles_published ON articles(is_published, published_at);
        CREATE INDEX IF NOT EXISTS idx_sharing_owner ON sharing(owner_id);
        CREATE FULLTEXT INDEX IF NOT EXISTS ft_articles ON articles(title, content);
    `,
    down: `
        DROP INDEX IF EXISTS idx_predictions_user ON predictions;
        DROP INDEX IF EXISTS idx_notifications_user ON notification_logs;
        DROP INDEX IF EXISTS idx_reminders_user ON reminders;
        DROP INDEX IF EXISTS idx_articles_published ON articles;
        DROP INDEX IF EXISTS idx_sharing_owner ON sharing;
        DROP INDEX IF EXISTS ft_articles ON articles;
    `
};
