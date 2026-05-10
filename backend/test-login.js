const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function testLogin() {
  try {
    console.log('🔍 Test de connexion et login...\n');
    
    // 1. Connexion à la BDD
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'carnet_sante'
    });
    
    console.log('✅ Connexion MySQL réussie\n');
    
    // 2. Vérifier si l'utilisateur existe
    const [users] = await connection.execute(
      'SELECT * FROM users WHERE email = ?',
      ['jean.dupont@email.com']
    );
    
    if (users.length === 0) {
      console.log('❌ Utilisateur non trouvé dans la BDD');
      console.log('📝 Création de l\'utilisateur...\n');
      
      // Créer l'utilisateur
      const hashedPassword = await bcrypt.hash('123456', 10);
      
      const [userResult] = await connection.execute(
        'INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
        ['jean.dupont@email.com', hashedPassword, 'patient']
      );
      
      const userId = userResult.insertId;
      console.log(`✅ Utilisateur créé avec ID: ${userId}`);
      
      // Créer le patient
      await connection.execute(
        'INSERT INTO patients (user_id, nom, prenom, date_naissance, sexe, civilite, telephone, ville) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [userId, 'Dupont', 'Jean', '1995-08-25', 'Masculin', 'Monsieur', '+225 09 09 99 9', 'Abidjan']
      );
      
      console.log('✅ Patient créé\n');
      
      // Re-récupérer l'utilisateur
      const [newUsers] = await connection.execute(
        'SELECT * FROM users WHERE email = ?',
        ['jean.dupont@email.com']
      );
      
      console.log('Utilisateur créé:', newUsers[0]);
    } else {
      console.log('✅ Utilisateur trouvé:', users[0].email);
      console.log('ID:', users[0].id);
      console.log('Role:', users[0].role);
      
      // 3. Tester le mot de passe
      const isValid = await bcrypt.compare('123456', users[0].password);
      console.log('Password valide:', isValid ? '✅ OUI' : '❌ NON');
      
      if (!isValid) {
        console.log('\n⚠️  Le mot de passe est invalide. Réinitialisation...');
        const hashedPassword = await bcrypt.hash('123456', 10);
        await connection.execute(
          'UPDATE users SET password = ? WHERE id = ?',
          [hashedPassword, users[0].id]
        );
        console.log('✅ Mot de passe réinitialisé');
      }
    }
    
    // 4. Test complet de connexion
    console.log('\n🧪 Test de connexion complète...');
    const [finalUsers] = await connection.execute(
      'SELECT u.id, u.email, u.password, p.* FROM users u LEFT JOIN patients p ON u.id = p.user_id WHERE u.email = ?',
      ['jean.dupont@email.com']
    );
    
    if (finalUsers.length > 0) {
      const user = finalUsers[0];
      const isPasswordValid = await bcrypt.compare('123456', user.password);
      
      if (isPasswordValid) {
        console.log('✅ LOGIN RÉUSSI !');
        console.log('\nDonnées utilisateur:');
        console.log({
          id: user.id,
          email: user.email,
          nom: user.nom,
          prenom: user.prenom
        });
      } else {
        console.log('❌ Mot de passe incorrect');
      }
    }
    
    await connection.end();
    console.log('\n✅ Test terminé avec succès !');
    
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    console.error('\nDétails:', error);
  }
}

testLogin();