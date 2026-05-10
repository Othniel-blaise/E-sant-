// Script de debug pour tester les updates
const fetch = require('node-fetch');

const API_URL = ' http://192.168.79.128:3000/api';

async function testUpdate() {
  try {
    console.log('🧪 Test de mise à jour du profil...\n');
    
    // 1. Test de connexion
    console.log('1️⃣ Test de connexion...');
    const testResponse = await fetch(`${API_URL}/test`);
    const testData = await testResponse.json();
    console.log('✅ API accessible:', testData.message);
    console.log('✅ Base de données:', testData.database);
    
    // 2. Test de login pour obtenir un token
    console.log('\n2️⃣ Test de connexion utilisateur...');
    const loginResponse = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password123'
      })
    });
    
    if (loginResponse.status === 401) {
      console.log('❌ Utilisateur de test non trouvé');
      console.log('💡 Créons un utilisateur de test...');
      
      // Créer un utilisateur de test
      const registerResponse = await fetch(`${API_URL}/auth/register-patient`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'password123'
        })
      });
      
      if (registerResponse.ok) {
        console.log('✅ Utilisateur de test créé');
        
        // Relancer le login
        const newLoginResponse = await fetch(`${API_URL}/auth/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: 'test@example.com',
            password: 'password123'
          })
        });
        
        if (newLoginResponse.ok) {
          const loginData = await newLoginResponse.json();
          console.log('✅ Connexion réussie');
          await testUpdateWithToken(loginData.token);
        }
      } else {
        console.log('❌ Erreur création utilisateur');
      }
    } else if (loginResponse.ok) {
      const loginData = await loginResponse.json();
      console.log('✅ Connexion réussie');
      await testUpdateWithToken(loginData.token);
    }
    
  } catch (error) {
    console.error('❌ Erreur:', error.message);
  }
}

async function testUpdateWithToken(token) {
  try {
    // 3. Test de récupération du profil
    console.log('\n3️⃣ Test récupération profil...');
    const profileResponse = await fetch(`${API_URL}/patient/profil`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (profileResponse.ok) {
      const profile = await profileResponse.json();
      console.log('✅ Profil récupéré:', profile.nom, profile.prenom);
    } else {
      console.log('❌ Erreur récupération profil:', profileResponse.status);
      return;
    }
    
    // 4. Test de mise à jour d'un champ
    console.log('\n4️⃣ Test mise à jour champ...');
    const fieldUpdateResponse = await fetch(`${API_URL}/patient/field`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        field: 'nom',
        value: 'Test Updated'
      })
    });
    
    if (fieldUpdateResponse.ok) {
      const fieldResult = await fieldUpdateResponse.json();
      console.log('✅ Champ mis à jour:', fieldResult.message);
    } else {
      const fieldError = await fieldUpdateResponse.json();
      console.log('❌ Erreur mise à jour champ:', fieldError);
    }
    
    // 5. Test de mise à jour complète
    console.log('\n5️⃣ Test mise à jour complète...');
    const fullUpdateResponse = await fetch(`${API_URL}/patient/profil`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        nom: 'Dupont',
        prenom: 'Jean',
        civilite: 'Monsieur',
        date_naissance: '1990-01-01',
        sexe: 'Masculin',
        telephone: '+225 01 23 45 67',
        adresse: '123 Rue Test',
        ville: 'Abidjan',
        groupe_sanguin: 'A+',
        poids: 70,
        taille: 175
      })
    });
    
    if (fullUpdateResponse.ok) {
      const fullResult = await fullUpdateResponse.json();
      console.log('✅ Profil mis à jour:', fullResult.message);
    } else {
      const fullError = await fullUpdateResponse.json();
      console.log('❌ Erreur mise à jour complète:', fullError);
    }
    
    // 6. Vérifier les changements
    console.log('\n6️⃣ Vérification des changements...');
    const verifyResponse = await fetch(`${API_URL}/patient/profil`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (verifyResponse.ok) {
      const updatedProfile = await verifyResponse.json();
      console.log('✅ Profil après mise à jour:');
      console.log('   Nom:', updatedProfile.nom);
      console.log('   Prénom:', updatedProfile.prenom);
      console.log('   Téléphone:', updatedProfile.telephone);
      console.log('   Ville:', updatedProfile.ville);
    }
    
  } catch (error) {
    console.error('❌ Erreur test update:', error.message);
  }
}

// Exécuter le test
testUpdate();
