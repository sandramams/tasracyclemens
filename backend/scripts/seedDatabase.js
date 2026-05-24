require('dotenv').config({ path: '../.env' });
const pool = require('../src/config/database');

(async () => {
    console.log('🌱 Peuplement de la base...\n');
    const seeders = [
        '20260101-seed-users',
        '20260102-seed-symptoms',
        '20260103-seed-contraception',
        '20260104-seed-medications',
        '20260105-seed-products',
        '20260106-seed-articles',
        '20260107-seed-tips'
    ];
    for (const s of seeders) {
        try {
            await require(`../src/seeders/${s}`)(pool);
        } catch (e) {
            console.error(`❌ ${s}:`, e.message);
        }
    }
    console.log('\n✅ Peuplement terminé');
    process.exit(0);
})();
