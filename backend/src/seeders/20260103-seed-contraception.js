module.exports = async (pool) => {
    const methods = [
        ['Pilule Combinée', 'pill', '💊', 99.7],
        ['Pilule Progestative', 'pill', '💊', 99.0],
        ['DIU Cuivre', 'iud', '🔧', 99.2],
        ['DIU Hormonal', 'iud', '🔧', 99.8],
        ['Implant Contraceptif', 'implant', '💉', 99.95],
        ['Préservatif Masculin', 'barrier', '🔴', 98.0],
        ['Planification Naturelle', 'natural', '📅', 76.0],
        ['Aucune Méthode', 'none', '❌', 0]
    ];
    for (const [name, type, icon, rate] of methods) {
        await pool.execute(
            'INSERT INTO contraception_methods (id, name, name_fr, type, icon, effectiveness_rate) VALUES (UUID(), ?, ?, ?, ?, ?)',
            [name, name, type, icon, rate]
        );
    }
    console.log(`✅ ${methods.length} méthodes contraceptives créées`);
};
