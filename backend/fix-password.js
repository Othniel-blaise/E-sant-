// fix-password.js
const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');

async function fixPassword() {
  const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'carnet_sante'
  });

  const email = 'votre_email@test.com';
  const newPassword = 'votre_mot_de_passe';

  try {
    // Hacher le nouveau mot de passe
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    // Mettre à jour la base de données
    await pool.query(
      'UPDATE users SET password = ? WHERE email = ?',
      [hashedPassword, email]
    );

    console.log('✅ Mot de passe corrigé !');
    console.log('Nouveau hash:', hashedPassword);
    
  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await pool.end();
  }
}

fixPassword();