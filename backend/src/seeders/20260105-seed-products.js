module.exports = async (pool) => {
    const products = [
        ['Serviette Légère', 'pad', 'light', false],
        ['Serviette Normale', 'pad', 'regular', false],
        ['Serviette Super', 'pad', 'super', false],
        ['Tampon Léger', 'tampon', 'light', false],
        ['Tampon Normal', 'tampon', 'regular', false],
        ['Coupe Menstruelle Petite', 'menstrual_cup', 'regular', true],
        ['Coupe Menstruelle Grande', 'menstrual_cup', 'super', true],
        ['Culotte Menstruelle Légère', 'period_panty', 'light', true],
        ['Protège-Slip', 'liner', 'light', false]
    ];
    for (const [name, type, absorbency, eco] of products) {
        await pool.execute(
            'INSERT INTO period_products (id, name, name_fr, type, absorbency_level, is_eco_friendly) VALUES (UUID(), ?, ?, ?, ?, ?)',
            [name, name, type, absorbency, eco]
        );
    }
    console.log(`✅ ${products.length} produits menstruels créés`);
};
