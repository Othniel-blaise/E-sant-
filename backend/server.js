// backend/server.js - VERSION COMPLÈTE ET TESTÉE
const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configuration MySQL
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'carnet_sante',
  waitForConnections: true, 
  connectionLimit: 10,
  queueLimit: 0
};

// Pool de connexions
let pool = null;

// Secret JWT
const JWT_SECRET = process.env.JWT_SECRET || 'votre_secret_jwt_super_securise';

// ========================================
// MIDDLEWARE D'AUTHENTIFICATION
// ========================================
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token manquant' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Token invalide' });
    }
    req.user = user;
    next();
  });
};

// ========================================
// ROUTES PUBLIQUES
// ========================================

// Test
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'API Carnet Santé Digital fonctionne !',
    timestamp: new Date().toISOString(),
    database: pool ? 'Connecté' : 'Non connecté'
  });
});

// Login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  console.log('📝 Tentative de connexion:', email);

  if (!pool) {
    return res.status(500).json({ error: 'Base de données non connectée' });
  }

  try {
    const [users] = await pool.query(
      `SELECT u.id, u.email, u.password, u.role,
              p.nom, p.prenom, p.photo, p.telephone
       FROM users u 
       LEFT JOIN patients p ON u.id = p.user_id 
       WHERE u.email = ?`,
      [email]
    );

    if (users.length === 0) {
      console.log('❌ Utilisateur non trouvé');
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    const user = users[0];
    const isValid = await bcrypt.compare(password, user.password);
    
    if (!isValid) {
      console.log('❌ Mot de passe incorrect');
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    console.log('✅ Connexion réussie !');

    res.json({
      message: 'Connexion réussie',
      token,
      user: {
        id: user.id,
        email: user.email,
        nom: user.nom,
        prenom: user.prenom,
        photo: user.photo,
        telephone: user.telephone,
      }
    });

  } catch (error) {
    console.error('❌ Erreur:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Inscription Patient
app.post('/api/auth/register-patient', async (req, res) => {
  const { nom, prenom, numero, email, password } = req.body;
  
  console.log('📝 Tentative d\'inscription:', { email, nom, prenom, numero });
  
  if (!pool) {
    return res.status(500).json({ error: 'Base de données non connectée' });
  }
  
  // Validation
  if (!email || !password) {
    return res.status(400).json({ error: 'Email et mot de passe requis' });
  }
  
  if (!nom || !prenom || !numero) {
    return res.status(400).json({ error: 'Nom, prénom et numéro de téléphone requis' });
  }
  
  try {
    // Vérifier si l'email existe déjà
    const [existing] = await pool.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );
    
    if (existing.length > 0) {
      console.log('❌ Email déjà utilisé');
      return res.status(400).json({ error: 'Cet email est déjà utilisé' });
    }
    
    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Insérer l'utilisateur
    const [userResult] = await pool.query(
      'INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
      [email, hashedPassword, 'patient']
    );
    
    const userId = userResult.insertId;
    
    // Créer un patient avec les données fournies
    await pool.query(
      `INSERT INTO patients (
        user_id, 
        nom, 
        prenom, 
        date_naissance, 
        sexe, 
        civilite, 
        telephone, 
        ville
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        nom,
        prenom,
        '2000-01-01',  // Date par défaut, peut être modifiée plus tard
        'Non spécifié',  // Sexe par défaut
        'Non spécifié',  // Civilité par défaut
        numero,
        'Abidjan'  // Ville par défaut
      ]
    );
    
    console.log('✅ Inscription réussie ! UserId:', userId, 'Patient:', nom, prenom);
    
    res.status(201).json({
      message: 'Inscription réussie',
      userId: userId,
      patient: {
        nom,
        prenom,
        telephone: numero
      }
    });
    
  } catch (error) {
    console.error('❌ Erreur inscription:', error);
    res.status(500).json({ error: 'Erreur serveur lors de l\'inscription' });
  }
});

// ========================================
// ROUTES PROTÉGÉES
// ========================================

// Profil
// 🔹 Récupérer le profil du patient avec ses données médicales
app.get('/api/patient/profil', authenticateToken, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ error: 'Base de données non connectée' });
  }

  try {
    const [rows] = await pool.query(`
      SELECT 
        p.id AS patient_id,
        p.nom, p.prenom, p.civilite, p.date_naissance, p.sexe,
        p.telephone, p.adresse, p.ville, p.created_at, p.updated_at,
        d.groupe_sanguin, d.taille, d.poids
      FROM patients p
      LEFT JOIN donnees_medicales d ON d.patient_id = p.id
      WHERE p.user_id = ?
    `, [req.user.id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Patient non trouvé' });
    }

    res.json(rows[0]);

  } catch (error) {
    console.error('Erreur profil:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});


// 🔹 Mettre à jour le profil patient + données médicales
app.put('/api/patient/profil', authenticateToken, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ error: 'Base de données non connectée' });
  }

  try {
    const {
      nom, prenom, civilite, date_naissance, sexe,
      telephone, adresse, ville,
      groupe_sanguin,  poids, taille
    } = req.body;

    // Vérifier si le patient existe
    const [existingPatient] = await pool.query(
      'SELECT id FROM patients WHERE user_id = ?',
      [req.user.id]
    );

    if (existingPatient.length === 0) {
      return res.status(404).json({ error: 'Patient non trouvé' });
    }

    const patientId = existingPatient[0].id;

    // ✅ Mettre à jour la table patients
    await pool.query(`
      UPDATE patients SET 
        nom = ?, prenom = ?, civilite = ?, date_naissance = ?, 
        sexe = ?, telephone = ?, adresse = ?, ville = ?, updated_at = NOW()
      WHERE id = ?
    `, [nom, prenom, civilite, date_naissance, sexe, telephone, adresse, ville, patientId]);

    // ✅ Vérifier si des données médicales existent déjà
    const [medicalData] = await pool.query(
      'SELECT id FROM donnees_medicales WHERE patient_id = ?',
      [patientId]
    );

    if (medicalData.length > 0) {
      // 🔄 Mise à jour
      await pool.query(`
        UPDATE donnees_medicales SET 
          groupe_sanguin = ?,  taille = ?, poids = ?, updated_at = NOW()
        WHERE patient_id = ?
      `, [groupe_sanguin, taille, poids, patientId]);
    } else {
      // ➕ Insertion si aucune donnée médicale n’existe
      await pool.query(`
        INSERT INTO donnees_medicales (patient_id, groupe_sanguin,  taille, poids, created_at)
        VALUES (?, ?, ?, ?, ?, NOW())
      `, [patientId, groupe_sanguin,  taille, poids]);
    }

    res.json({ message: 'Profil et données médicales mis à jour avec succès' });

  } catch (error) {
    console.error('Erreur mise à jour profil:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});


// Mettre à jour un champ spécifique
app.patch('/api/patient/field', authenticateToken, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ error: 'Base de données non connectée' });
  }

  try {
    const { field, value } = req.body;

    // Vérifier que le champ est autorisé
    const allowedFields = [
      'nom', 'prenom', 'civilite', 'date_naissance', 'sexe', 
      'telephone', 'adresse', 'ville', 'groupe_sanguin', 'poids', 'taille'
    ];

    if (!allowedFields.includes(field)) {
      return res.status(400).json({ error: 'Champ non autorisé' });
    }

    // Mettre à jour le champ
    await pool.query(
      `UPDATE patients SET ${field} = ?, updated_at = NOW() WHERE user_id = ?`,
      [value, req.user.id]
    );

    console.log(`✅ Champ ${field} mis à jour:`, value);

    res.json({ message: 'Champ mis à jour avec succès' });

  } catch (error) {
    console.error('Erreur mise à jour champ:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Consultations
app.get('/api/patient/consultations', authenticateToken, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ error: 'Base de données non connectée' });
  }

  try {
    const [patient] = await pool.query(
      'SELECT id FROM patients WHERE user_id = ?', 
      [req.user.id]
    );
    
    if (patient.length === 0) {
      return res.json([]);
    }

    const [consultations] = await pool.query(
      `SELECT 
        id,
        date_consultation,
        medecin,
        specialite,
        hopital_cabinet as hopital,
        motif
       FROM consultations 
       WHERE patient_id = ? 
       ORDER BY date_consultation DESC`,
      [patient[0].id]
    );
    
    res.json(consultations);
  } catch (error) {
    console.error('Erreur consultations:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Ordonnances
app.get('/api/patient/ordonnances', authenticateToken, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ error: 'Base de données non connectée' });
  }

  try {
    const [patient] = await pool.query(
      'SELECT id FROM patients WHERE user_id = ?',
      [req.user.id]
    );
    
    if (patient.length === 0) {
      return res.json([]);
    }

    const [ordonnances] = await pool.query(
      `SELECT 
        id,
        date_ordonnance,
        medecin,
        specialite,
        fichier_pdf,
        statut
       FROM ordonnances 
       WHERE patient_id = ? 
       ORDER BY date_ordonnance DESC`,
      [patient[0].id]
    );
    
    res.json(ordonnances);
  } catch (error) {
    console.error('Erreur ordonnances:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Vaccins
app.get('/api/patient/vaccins', authenticateToken, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ error: 'Base de données non connectée' });
  }

  try {
    const [patient] = await pool.query(
      'SELECT id FROM patients WHERE user_id = ?',
      [req.user.id]
    );
    
    if (patient.length === 0) {
      return res.json([]);
    }

    const [vaccins] = await pool.query(
      `SELECT 
        id,
        nom,
        date_vaccin as date_vaccination,
        prochain_rappel,
        medecin,
        lieu
       FROM vaccins 
       WHERE patient_id = ? 
       ORDER BY date_vaccin DESC`,
      [patient[0].id]
    );
    
    res.json(vaccins);
  } catch (error) {
    console.error('Erreur vaccins:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ========================================
// ROUTES DOCUMENTS
// ========================================

// Upload document
app.post('/api/documents/upload', authenticateToken, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ error: 'Base de données non connectée' });
  }

  try {
    const { 
      patient_id, 
      type, 
      nom, 
      fichier, 
      image, 
      type_fichier, 
      sous_type, 
      taille_fichier, 
      mime_type 
    } = req.body;

    // Vérifier que le patient appartient à l'utilisateur
    const [patient] = await pool.query(
      'SELECT id FROM patients WHERE id = ? AND user_id = ?',
      [patient_id, req.user.id]
    );

    if (patient.length === 0) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    // Supprimer l'ancien document du même type et sous_type
    await pool.query(
      'UPDATE documents SET statut = "Supprimé" WHERE patient_id = ? AND type = ? AND sous_type = ?',
      [patient_id, type, sous_type]
    );

    // Insérer le nouveau document dans la table documents existante
    const [result] = await pool.query(
      `INSERT INTO documents (
        patient_id, type, nom, fichier, image, type_fichier, 
        sous_type, taille_fichier, mime_type, statut
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [patient_id, type, nom, fichier, image, type_fichier, 
       sous_type, taille_fichier, mime_type, 'Actif']
    );

    console.log('✅ Document uploadé:', result.insertId);

    res.json({
      id: result.insertId,
      message: 'Document uploadé avec succès'
    });

  } catch (error) {
    console.error('Erreur upload document:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Récupérer documents d'un patient
app.get('/api/documents/patient/:patientId', authenticateToken, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ error: 'Base de données non connectée' });
  }

  try {
    const { patientId } = req.params;

    // Vérifier que le patient appartient à l'utilisateur
    const [patient] = await pool.query(
      'SELECT id FROM patients WHERE id = ? AND user_id = ?',
      [patientId, req.user.id]
    );

    if (patient.length === 0) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    const [documents] = await pool.query(
      `SELECT 
        id, type, nom, fichier, image, type_fichier, 
        sous_type, taille_fichier, mime_type, statut,
        date_upload, created_at, updated_at
       FROM documents 
       WHERE patient_id = ? AND statut = 'Actif'
       ORDER BY date_upload DESC`,
      [patientId]
    );

    res.json(documents);

  } catch (error) {
    console.error('Erreur récupération documents:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Supprimer document
app.delete('/api/documents/:documentId', authenticateToken, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ error: 'Base de données non connectée' });
  }

  try {
    const { documentId } = req.params;

    // Vérifier que le document appartient à l'utilisateur
    const [document] = await pool.query(
      `SELECT d.* FROM documents d 
       JOIN patients p ON d.patient_id = p.id 
       WHERE d.id = ? AND p.user_id = ?`,
      [documentId, req.user.id]
    );

    if (document.length === 0) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    // Marquer comme supprimé (soft delete)
    await pool.query(
      'UPDATE documents SET statut = "Supprimé" WHERE id = ?',
      [documentId]
    );

    console.log('✅ Document supprimé:', documentId);

    res.json({ message: 'Document supprimé avec succès' });

  } catch (error) {
    console.error('Erreur suppression document:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ========================================
// DÉMARRAGE DU SERVEUR
// ========================================
const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    // Initialiser le pool MySQL
    console.log('🔄 Connexion à MySQL...');
    pool = mysql.createPool(dbConfig);
    
    // Tester la connexion
    const connection = await pool.getConnection();
    console.log('✅ MySQL connecté !');
    connection.release();

    // Démarrer le serveur Express
    app.listen(PORT, '0.0.0.0', () => {
      console.log('');
      console.log('='.repeat(60));
      console.log('🚀 SERVEUR DÉMARRÉ AVEC SUCCÈS');
      console.log('='.repeat(60));
      console.log(`📍 URL locale:     http://localhost:${PORT}`);
      console.log(`📱 URL mobile:     http://192.168.1.19:${PORT}`);
      console.log(`📊 Base de données: ${dbConfig.database}`);
      console.log('');
      console.log('🧪 ROUTES DISPONIBLES:');
      console.log(`GET  ${PORT}/api/test`);
      console.log(`POST ${PORT}/api/auth/login`);
      console.log(`POST ${PORT}/api/auth/register-patient`);
      console.log(`   GET  ${PORT}/api/patient/profil (protégé)`);
      console.log(`   PUT  ${PORT}/api/patient/profil (protégé)`);
      console.log(`   PATCH ${PORT}/api/patient/field (protégé)`);
      console.log(`   GET  ${PORT}/api/patient/consultations (protégé)`);
      console.log(`   GET  ${PORT}/api/patient/ordonnances (protégé)`);
      console.log(`   GET  ${PORT}/api/patient/vaccins (protégé)`);
      console.log('='.repeat(60));
      console.log('');
    });

  } catch (error) {
    console.error('');
    console.error('❌ ERREUR DE DÉMARRAGE');
    console.error('='.repeat(60));
    console.error('Erreur:', error.message);
    console.error('');
    console.error('🔧 SOLUTIONS:');
    console.error('1. Vérifiez que WAMP/MySQL est démarré');
    console.error('2. Vérifiez que la base "carnet_sante" existe');
    console.error('3. Vérifiez les identifiants dans .env');
    console.error('='.repeat(60));
    process.exit(1);
  }
}

// Lancer le serveur
startServer();

// Gestion propre de l'arrêt
process.on('SIGINT', async () => {
  console.log('\n🛑 Arrêt du serveur...');
  if (pool) {
    await pool.end();
    console.log('✅ Connexions fermées');
  }
  process.exit(0);
});

module.exports = app;