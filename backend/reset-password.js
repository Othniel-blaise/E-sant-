// backend/reset-password.js
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function resetPassword() {
  try {
    console.log('🔄 Réinitialisation du mot de passe...\n');
    
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'carnet_sante'
    });
    
    console.log('✅ Connecté à MySQL\n');
    
    // Email de l'utilisateur à réinitialiser
    const email = 'atomiqueesty@gmail.com';
    const newPassword = '123456';
    
    // Vérifier si l'utilisateur existe
    const [users] = await connection.execute(
      'SELECT id, email FROM users WHERE email = ?',
      [email]
    );
    
    if (users.length === 0) {
      console.log('❌ Utilisateur non trouvé !');
      console.log(`Voulez-vous créer un utilisateur avec l'email: ${email} ?`);
      await connection.end();
      return;
    }
    
    console.log(`✅ Utilisateur trouvé: ${users[0].email}`);
    
    // Hasher le nouveau mot de passe
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    // Mettre à jour le mot de passe
    await connection.execute(
      'UPDATE users SET password = ? WHERE email = ?',
      [hashedPassword, email]
    );
    
    console.log('✅ Mot de passe réinitialisé avec succès !');
    console.log('');
    console.log('🔐 IDENTIFIANTS DE CONNEXION:');
    console.log(`   Email:    ${email}`);
    console.log(`   Password: ${newPassword}`);
    console.log('');
    
    // Test du nouveau mot de passe
    const [testUsers] = await connection.execute(
      'SELECT password FROM users WHERE email = ?',
      [email]
    );
    
    const isValid = await bcrypt.compare(newPassword, testUsers[0].password);
    console.log(`✅ Test de vérification: ${isValid ? 'SUCCÈS' : 'ÉCHEC'}`);
    
    await connection.end();
    console.log('\n✅ Terminé ! Vous pouvez maintenant vous connecter.');
    
  } catch (error) {
    console.error('❌ Erreur:', error.message);
  }
}

resetPassword();