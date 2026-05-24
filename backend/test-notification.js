require('dotenv').config();
const NotificationService = require('./src/services/notification.service');

(async () => {
    console.log('🔔 Test des notifications...\n');
    
    // Récupérer le premier utilisateur
    const pool = require('./src/config/database');
    const [users] = await pool.execute('SELECT id, name, email FROM users WHERE deleted_at IS NULL LIMIT 1');
    
    if (users.length === 0) {
        console.log('❌ Aucun utilisateur trouvé');
        return;
    }
    
    const user = users[0];
    console.log(`Utilisateur test: ${user.name} (${user.email})`);
    
    // Test 1: Envoyer un rappel de règles
    console.log('\n📱 Test rappel de règles...');
    const result = await NotificationService.sendPeriodReminder(user.id);
    console.log('Résultat:', result);
    
    // Test 2: Vérifier les notifications en base
    const notifications = await NotificationService.getUserNotifications(user.id);
    console.log(`\n📊 Notifications en base: ${notifications.length}`);
    
    process.exit(0);
})();
