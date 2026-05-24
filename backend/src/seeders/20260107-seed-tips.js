module.exports = async (pool) => {
    const tips = [
        ['Buvez beaucoup d\'eau pendant vos règles', 'nutrition', 'MENSTRUAL'],
        ['Le yoga doux peut soulager les crampes', 'exercise', 'MENSTRUAL'],
        ['Votre énergie est au maximum pendant l\'ovulation', 'self_care', 'OVULATION'],
        ['Pratiquez l\'auto-soin pendant la phase lutéale', 'mental_health', 'LUTEAL'],
        ['Les oméga-3 aident à réduire l\'inflammation', 'nutrition', 'ALL'],
        ['Tenez un journal de vos symptômes', 'self_care', 'ALL'],
        ['La méditation réduit le stress du SPM', 'mental_health', 'LUTEAL'],
        ['L\'exercice modéré améliore l\'humeur', 'exercise', 'ALL'],
        ['Dormez 7-8h pour réguler vos hormones', 'sleep', 'ALL'],
        ['Les graines de lin aident à équilibrer les hormones', 'nutrition', 'FOLLICULAR']
    ];
    for (const [tip, category, phase] of tips) {
        await pool.execute(
            'INSERT INTO daily_tips (id, content, content_fr, category, cycle_phase, is_active) VALUES (UUID(), ?, ?, ?, ?, TRUE)',
            [tip, tip, category, phase]
        );
    }
    console.log(`✅ ${tips.length} astuces créées`);
};
