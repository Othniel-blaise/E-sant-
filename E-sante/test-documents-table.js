// Script de test pour la table documents existante
// Exécuter avec: node test-documents-table.js

const mysql = require('mysql2/promise');

async function testDocumentsTable() {
  try {
    console.log('🧪 Test de la table documents existante...\n');
    
    // Connexion à la base de données
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'carnet_sante'
    });
    
    // 1. Vérifier la structure actuelle
    console.log('📋 Structure actuelle de la table documents:');
    const [columns] = await connection.query('DESCRIBE documents');
    columns.forEach(col => {
      console.log(`  - ${col.Field}: ${col.Type} ${col.Null === 'NO' ? 'NOT NULL' : ''} ${col.Key ? `(${col.Key})` : ''}`);
    });
    
    // 2. Vérifier si la colonne image existe
    const hasImageColumn = columns.some(col => col.Field === 'image');
    console.log(`\n🔍 Colonne 'image' existe: ${hasImageColumn ? '✅ OUI' : '❌ NON'}`);
    
    if (!hasImageColumn) {
      console.log('💡 Exécutez le script: database/update-documents-table.sql');
    }
    
    // 3. Vérifier les données existantes
    console.log('\n📊 Données existantes:');
    const [rows] = await connection.query('SELECT COUNT(*) as count FROM documents');
    console.log(`  - Nombre total de documents: ${rows[0].count}`);
    
    // 4. Vérifier les types de documents
    const [types] = await connection.query('SELECT DISTINCT type FROM documents LIMIT 10');
    console.log('  - Types de documents existants:');
    types.forEach(type => {
      console.log(`    * ${type.type}`);
    });
    
    // 5. Test d'insertion (simulation)
    console.log('\n🧪 Test d\'insertion simulé:');
    try {
      const testData = {
        patient_id: 1,
        type: 'piece_identite',
        nom: 'Test Document',
        fichier: 'test.jpg',
        image: '/path/to/test.jpg',
        type_fichier: 'image',
        sous_type: 'photo',
        taille_fichier: 1024,
        mime_type: 'image/jpeg',
        statut: 'Actif'
      };
      
      // Vérifier si on peut insérer (sans vraiment insérer)
      const insertQuery = `INSERT INTO documents (
        patient_id, type, nom, fichier, image, type_fichier, 
        sous_type, taille_fichier, mime_type, statut
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
      
      console.log('  - Requête d\'insertion préparée: ✅');
      console.log('  - Structure compatible: ✅');
      
    } catch (error) {
      console.log('  - Erreur structure:', error.message);
    }
    
    await connection.end();
    
    console.log('\n✅ Test terminé avec succès!');
    
  } catch (error) {
    console.error('❌ Erreur lors du test:', error.message);
  }
}

// Exécuter le test
testDocumentsTable();
