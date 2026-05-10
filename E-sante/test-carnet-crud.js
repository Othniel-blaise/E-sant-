// Script de test pour le CRUD du carnet patient
// Exécuter avec: node test-carnet-crud.js

const fetch = require('node-fetch');

const API_URL = ' http://192.168.79.128:3000/api';

// Test du CRUD carnet patient
async function testCarnetCRUD() {
  try {
    console.log('🧪 Test du CRUD carnet patient...\n');
    
    // 1. Test de récupération du profil
    console.log('1️⃣ Test récupération profil...');
    const profileResponse = await fetch(`${API_URL}/patient/profil`, {
      headers: {
        'Authorization': 'Bearer test-token'
      }
    });
    
    if (profileResponse.status === 401) {
      console.log('✅ Route protégée correctement (401 Unauthorized)');
    } else {
      console.log('❌ Route non protégée ou erreur inattendue');
    }
    
    // 2. Test de mise à jour du profil
    console.log('\n2️⃣ Test mise à jour profil...');
    const updateResponse = await fetch(`${API_URL}/patient/profil`, {
      method: 'PUT',
      headers: {
        'Authorization': 'Bearer test-token',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        nom: 'Test',
        prenom: 'Patient',
        civilite: 'M.',
        date_naissance: '1990-01-01',
        sexe: 'M',
        telephone: '0123456789',
        adresse: '123 Rue Test',
        ville: 'Paris',
        groupe_sanguin: 'A+',
        poids: 70,
        taille: 175
      })
    });
    
    if (updateResponse.status === 401) {
      console.log('✅ Route de mise à jour protégée correctement');
    } else {
      console.log('❌ Route de mise à jour non protégée');
    }
    
    // 3. Test de mise à jour d'un champ
    console.log('\n3️⃣ Test mise à jour champ...');
    const fieldResponse = await fetch(`${API_URL}/patient/field`, {
      method: 'PATCH',
      headers: {
        'Authorization': 'Bearer test-token',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        field: 'telephone',
        value: '0987654321'
      })
    });
    
    if (fieldResponse.status === 401) {
      console.log('✅ Route de mise à jour champ protégée correctement');
    } else {
      console.log('❌ Route de mise à jour champ non protégée');
    }
    
    // 4. Test de champ non autorisé
    console.log('\n4️⃣ Test champ non autorisé...');
    const invalidFieldResponse = await fetch(`${API_URL}/patient/field`, {
      method: 'PATCH',
      headers: {
        'Authorization': 'Bearer test-token',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        field: 'password',
        value: 'hack123'
      })
    });
    
    if (invalidFieldResponse.status === 401) {
      console.log('✅ Route protégée même pour champ invalide');
    } else if (invalidFieldResponse.status === 400) {
      console.log('✅ Validation des champs fonctionne');
    } else {
      console.log('❌ Problème de sécurité détecté');
    }
    
    console.log('\n✅ Tests CRUD terminés');
    
  } catch (error) {
    console.error('❌ Erreur lors des tests:', error.message);
  }
}

// Test de la structure de la base de données
async function testDatabaseStructure() {
  try {
    console.log('\n🧪 Test de la structure de la base de données...');
    
    const mysql = require('mysql2/promise');
    
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'carnet_sante'
    });
    
    // Vérifier la structure de la table patients
    const [columns] = await connection.query('DESCRIBE patients');
    
    console.log('📋 Structure de la table patients:');
    const requiredFields = [
      'nom', 'prenom', 'civilite', 'date_naissance', 'sexe', 
      'telephone', 'adresse', 'ville', 'groupe_sanguin', 'poids', 'taille'
    ];
    
    requiredFields.forEach(field => {
      const column = columns.find(col => col.Field === field);
      if (column) {
        console.log(`  ✅ ${field}: ${column.Type}`);
      } else {
        console.log(`  ❌ ${field}: MANQUANT`);
      }
    });
    
    await connection.end();
    
  } catch (error) {
    console.error('❌ Erreur test base de données:', error.message);
  }
}

// Exécuter les tests
async function runTests() {
  console.log('🚀 Démarrage des tests CRUD carnet...\n');
  
  await testCarnetCRUD();
  await testDatabaseStructure();
  
  console.log('\n✅ Tous les tests terminés');
}

runTests();
