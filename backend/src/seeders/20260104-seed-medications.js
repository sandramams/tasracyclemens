module.exports = async (pool) => {
    const meds = [
        ['Ibuprofen', 'Ibuprofène', 'pain_relief', '200-400mg toutes les 4-6 heures'],
        ['Paracétamol', 'Paracétamol', 'pain_relief', '500-1000mg toutes les 6 heures'],
        ['Naproxen', 'Naproxène', 'pain_relief', '220mg toutes les 8-12 heures'],
        ['Pilule Combinée', 'Pilule Combinée', 'hormonal', '1 comprimé par jour'],
        ['Supplément de Fer', 'Supplément de Fer', 'supplement', 'Selon prescription'],
        ['Magnésium', 'Magnésium', 'supplement', '200-400mg par jour'],
        ['Vitamine B6', 'Vitamine B6', 'supplement', '50-100mg par jour']
    ];
    for (const [name, name_fr, type, dosage] of meds) {
        await pool.execute(
            'INSERT INTO medications (id, name, name_fr, type, dosage_info) VALUES (UUID(), ?, ?, ?, ?)',
            [name, name_fr, type, dosage]
        );
    }
    console.log(`✅ ${meds.length} médicaments créés`);
};
