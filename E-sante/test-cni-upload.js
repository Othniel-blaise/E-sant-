// Script de test pour l'upload d'images CNI
// Exécuter avec: node test-cni-upload.js

const fetch = require('node-fetch');

const API_URL = 'http://192.168.79.128:3000/api';

// Test de l'API de documents
async function testDocumentsAPI() {
  try {
    console.log('🧪 Test de l\'API de documents...');
    
    // Test 1: Vérifier que la route existe
    const response = await fetch(`${API_URL}/documents/patient/1`, {
      method: 'GET',
      headers: {
        'Authorization': 'Bearer test-token'
      }
    });
    
    console.log('Status:', response.status);
    console.log('Headers:', response.headers.raw());
    
    if (response.status === 401) {
      console.log('✅ Route protégée correctement (401 Unauthorized)');
    } else {
      console.log('❌ Route non protégée ou erreur inattendue');
    }
    
  } catch (error) {
    console.error('❌ Erreur test API:', error.message);
  }
}

// Test de la structure de la base de données
async function testDatabaseStructure() {
  try {
    console.log('🧪 Test de la structure de la base de données...');
    
    const mysql = require('mysql2/promise');
    
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'carnet_sante'
    });
    
    // Vérifier si la table existe
    const [tables] = await connection.query(
      "SHOW TABLES LIKE 'documents_patients'"
    );
    
    if (tables.length > 0) {
      console.log('✅ Table documents_patients existe');
      
      // Vérifier la structure
      const [columns] = await connection.query(
        "DESCRIBE documents_patients"
      );
      
      console.log('📋 Structure de la table:');
      columns.forEach(col => {
        console.log(`  - ${col.Field}: ${col.Type} ${col.Null === 'NO' ? 'NOT NULL' : ''}`);
      });
      
    } else {
      console.log('❌ Table documents_patients n\'existe pas');
      console.log('💡 Exécutez le script: database/create-documents-table.sql');
    }
    
    await connection.end();
    
  } catch (error) {
    console.error('❌ Erreur test base de données:', error.message);
  }
}

// Exécuter les tests
async function runTests() {
  console.log('🚀 Démarrage des tests...\n');
  
  await testDatabaseStructure();
  console.log('');
  await testDocumentsAPI();
  
  console.log('\n✅ Tests terminés');
}

runTests();
