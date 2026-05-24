const { v4: uuidv4 } = require('uuid');
const { hash } = require('../utils/hashHelper');

module.exports = async (pool) => {
    const id = uuidv4();
    const password_hash = await hash('Demo1234!');
    await pool.execute(
        'INSERT INTO users (id, email, password_hash, name, age, objective) VALUES (?, ?, ?, ?, ?, ?)',
        [id, 'demo@tasracyclemens.com', password_hash, 'Marie Demo', 28, 'TRACKING']
    );
    console.log('✅ Utilisateur demo créé : demo@tasracyclemens.com / Demo1234!');
    return id;
};
