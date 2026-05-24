module.exports = async (pool) => {
    const articles = [
        ['comprendre-cycle-menstruel', 'Comprendre votre cycle menstruel', 'CYCLE', 'ALL', 5],
        ['phase-luteale-expliquee', 'La phase lutéale expliquée', 'CYCLE', 'LUTEAL', 4],
        ['signes-ovulation', 'Les signes de l\'ovulation', 'OVULATION', 'OVULATION', 6],
        ['gerer-spm-naturellement', 'Gérer le SPM naturellement', 'PMS', 'LUTEAL', 7],
        ['alimentation-regles', 'Alimentation pendant les règles', 'HEALTH', 'MENSTRUAL', 5]
    ];
    for (const [slug, title, category, phase, time] of articles) {
        await pool.execute(
            'INSERT INTO articles (id, title, slug, summary, content, category, phase_related, reading_time, difficulty, is_published, published_at) VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, ?, TRUE, NOW())',
            [title, slug, 'Résumé à compléter', 'Contenu à compléter', category, phase, time, 'BEGINNER']
        );
    }
    console.log(`✅ ${articles.length} articles créés`);
};
