module.exports = async (pool) => {
    const symptoms = [
        ['Crampes abdominales', 'PHYSICAL', 'cramps', 1],
        ['Seins sensibles', 'PHYSICAL', 'breast-tenderness', 2],
        ['Maux de tête', 'PHYSICAL', 'headache', 3],
        ['Douleurs lombaires', 'PHYSICAL', 'back-pain', 4],
        ['Fatigue', 'ENERGY', 'fatigue', 5],
        ['Acné', 'SKIN', 'acne', 6],
        ['Humeur triste', 'EMOTIONAL', 'sad-mood', 10],
        ['Irritabilité', 'EMOTIONAL', 'irritability', 11],
        ['Anxiété', 'EMOTIONAL', 'anxiety', 12],
        ['Ballonnements', 'DIGESTIVE', 'bloating', 30],
        ['Nausées', 'DIGESTIVE', 'nausea', 31],
        ['Pertes collantes', 'VAGINAL_DISCHARGE', 'sticky-discharge', 20],
        ['Pertes crémeuses', 'VAGINAL_DISCHARGE', 'creamy-discharge', 21],
        ['Pertes blanc d\'œuf', 'VAGINAL_DISCHARGE', 'egg-white-discharge', 22],
        ['Énergie élevée', 'ENERGY', 'high-energy', 40],
        ['Libido élevée', 'ENERGY', 'high-libido', 41],
        ['Insomnie', 'ENERGY', 'insomnia', 42],
        ['Constipation', 'DIGESTIVE', 'constipation', 32],
        ['Diarrhée', 'DIGESTIVE', 'diarrhea', 33],
        ['Baisse de motivation', 'EMOTIONAL', 'low-motivation', 13]
    ];
    for (const [name, category, icon, order] of symptoms) {
        await pool.execute(
            'INSERT INTO symptoms (id, name, category, icon_name, sort_order, is_common) VALUES (UUID(), ?, ?, ?, ?, TRUE)',
            [name, category, icon, order]
        );
    }
    console.log(`✅ ${symptoms.length} symptômes créés`);
};
