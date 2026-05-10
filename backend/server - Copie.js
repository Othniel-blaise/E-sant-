// backend/server.js - VERSION COMPLÈTE ET TESTÉE
const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configuration Multer pour l'upload de photos (avatars)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, 'uploads', 'photos');
    // Créer le dossier s'il n'existe pas
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Générer un nom unique pour le fichier
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `patient-${req.user?.id || 'unknown'}-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB max
  },
  fileFilter: (req, file, cb) => {
    // Accepter seulement les images
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Seules les images sont autorisées'), false);
    }
  }
});

// Configuration Multer pour les documents (stockage sous uploads/document)
const documentStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, 'uploads', 'document');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `doc-${req.user?.id || 'unknown'}-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const uploadDocument = multer({
  storage: documentStorage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB max pour documents/images
  },
  fileFilter: (req, file, cb) => {
    // Autoriser images et PDF
    if (file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Seuls les fichiers image ou PDF sont autorisés'), false);
    }
  }
});

// Servir les fichiers statiques
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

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
              p.nom AS patient_nom, p.prenom AS patient_prenom, p.photo AS patient_photo, p.telephone AS patient_tel,
              pr.nom AS pro_nom, pr.prenom AS pro_prenom, pr.photo AS pro_photo, pr.telephone AS pro_tel, pr.specialite AS pro_specialite, pr.role AS pro_role
       FROM users u 
       LEFT JOIN patients p ON u.id = p.user_id 
       LEFT JOIN professionnels pr ON u.id = pr.user_id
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
        role: user.role,
        nom: user.patient_nom || user.pro_nom || null,
        prenom: user.patient_prenom || user.pro_prenom || null,
        photo: user.patient_photo || user.pro_photo || null,
        telephone: user.patient_tel || user.pro_tel || null,
        specialite: user.pro_specialite || null,
        profilRole: user.pro_role || null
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

// ========================================
// ROUTES HÔPITAL (PROFESSIONNELS)
// ========================================

// Récupérer un patient par ID (réservé aux rôles medecin/infirmier/admin)
app.get('/api/hopital/patients/:id', authenticateToken, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ error: 'Base de données non connectée' });
  }
  if (!['medecin', 'infirmier', 'admin'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Accès réservé aux professionnels' });
  }
  try {
    const { id } = req.params;
    const [rows] = await pool.query(`
      SELECT 
        p.id AS patient_id,
        p.nom, p.prenom, p.civilite, p.date_naissance, p.sexe,
        p.telephone, p.adresse, p.ville, p.photo,
        d.groupe_sanguin, d.taille, d.poids
      FROM patients p
      LEFT JOIN donnees_medicales d ON d.patient_id = p.id
      WHERE p.id = ?
    `, [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Patient non trouvé' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Erreur patient par id:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Créer rapidement une consultation pour un patient (professionnels)
app.post('/api/hopital/consultations', authenticateToken, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ error: 'Base de données non connectée' });
  }
  if (!['medecin', 'infirmier', 'admin'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Accès réservé aux professionnels' });
  }
  try {
    const { patient_id, date_consultation, motif, specialite, hopital } = req.body;
    if (!patient_id) {
      return res.status(400).json({ error: 'patient_id requis' });
    }
    // Vérifier que patient_id correspond à un patient existant
    let resolvedPatientId = patient_id;
    const [byId] = await pool.query('SELECT id FROM patients WHERE id = ?', [patient_id]);
    if (byId.length === 0) {
      // Peut-être qu'on a reçu un user_id: tenter de résoudre
      const [byUser] = await pool.query('SELECT id FROM patients WHERE user_id = ?', [patient_id]);
      if (byUser.length > 0) {
        resolvedPatientId = byUser[0].id;
      } else {
        return res.status(404).json({ error: 'Patient non trouvé pour patient_id fourni' });
      }
    }

    const dateValue = date_consultation || new Date();
    const medecin = req.user.email; // identifiant du professionnel
    const [result] = await pool.query(
      `INSERT INTO consultations (patient_id, date_consultation, medecin, specialite, hopital_cabinet, motif, created_at)
       VALUES (?, ?, ?, ?, ?, ?, NOW())`,
      [resolvedPatientId, dateValue, medecin, specialite || null, hopital || null, motif || 'Consultation via QR']
    );
    res.status(201).json({ id: result.insertId, message: 'Consultation créée' });
  } catch (error) {
    console.error('Erreur création consultation:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Lister les consultations d'un patient (professionnels)
app.get('/api/hopital/consultations/patient/:id', authenticateToken, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ error: 'Base de données non connectée' });
  }
  if (!['medecin', 'infirmier', 'admin'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Accès réservé aux professionnels' });
  }
  try {
    const { id } = req.params;
    const [exists] = await pool.query('SELECT id FROM patients WHERE id = ?', [id]);
    if (exists.length === 0) {
      return res.status(404).json({ error: 'Patient non trouvé' });
    }
    const [rows] = await pool.query(`
      SELECT 
        id,
        patient_id,
        date_consultation,
        medecin,
        specialite,
        hopital_cabinet AS hopital,
        motif
      FROM consultations
      WHERE patient_id = ?
      ORDER BY date_consultation DESC, id DESC
    `, [id]);
    res.json(rows);
  } catch (error) {
    console.error('Erreur liste consultations:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Récupérer les données médicales d'un patient (professionnels)
app.get('/api/hopital/patient/:id/donnees-medicales', authenticateToken, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ error: 'Base de données non connectée' });
  }
  if (!['medecin', 'infirmier', 'admin'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Accès réservé aux professionnels' });
  }
  try {
    const { id } = req.params;
    const [exists] = await pool.query('SELECT id FROM patients WHERE id = ?', [id]);
    if (exists.length === 0) {
      return res.status(404).json({ error: 'Patient non trouvé' });
    }
    const [rows] = await pool.query(`
      SELECT 
        groupe_sanguin,
        taille,
        poids,
        created_at,
        updated_at
      FROM donnees_medicales
      WHERE patient_id = ?
    `, [id]);
    res.json(rows[0] || {});
  } catch (error) {
    console.error('Erreur données médicales:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Récupérer les ordonnances d'un patient (professionnels)
app.get('/api/hopital/patient/:id/ordonnances', authenticateToken, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ error: 'Base de données non connectée' });
  }
  if (!['medecin', 'infirmier', 'admin'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Accès réservé aux professionnels' });
  }
  try {
    const { id } = req.params;
    const [exists] = await pool.query('SELECT id FROM patients WHERE id = ?', [id]);
    if (exists.length === 0) {
      return res.status(404).json({ error: 'Patient non trouvé' });
    }
    const [rows] = await pool.query(`
      SELECT 
        id,
        date_ordonnance,
        medecin,
        specialite,
        fichier_pdf,
        statut
      FROM ordonnances
      WHERE patient_id = ?
      ORDER BY date_ordonnance DESC
    `, [id]);
    res.json(rows);
  } catch (error) {
    console.error('Erreur ordonnances:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});


// Enregistrer une pré-consultation (prise de constantes)
app.post('/api/hopital/patient/:id/pre-consultations', authenticateToken, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ error: 'Base de données non connectée' });
  }
  if (!['medecin', 'infirmier', 'admin'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Accès réservé aux professionnels' });
  }

  const toNullableNumber = (value) => {
    if (value === undefined || value === null || value === '') return null;
    const parsed = Number(value);
    return Number.isNaN(parsed) ? null : parsed;
  };

  const normalizeCustomFields = (fields) => {
    if (!Array.isArray(fields)) return null;
    const cleaned = fields
      .map((field) => ({
        label: typeof field.label === 'string' ? field.label.trim() : '',
        value: typeof field.value === 'string' ? field.value.trim() : ''
      }))
      .filter((field) => field.label && field.value);

    if (cleaned.length === 0) return null;
    return cleaned.reduce((acc, field) => {
      acc[field.label] = field.value;
      return acc;
    }, {});
  };

  try {
    const { id } = req.params;
    const [exists] = await pool.query('SELECT id FROM patients WHERE id = ?', [id]);
    if (exists.length === 0) {
      return res.status(404).json({ error: 'Patient non trouvé' });
    }

    const payload = {
      taille_cm: toNullableNumber(req.body.taille),
      poids_kg: toNullableNumber(req.body.poids),
      temperature_c: toNullableNumber(req.body.temperature),
      tension_systolique: toNullableNumber(req.body.tensionSystolique),
      tension_diastolique: toNullableNumber(req.body.tensionDiastolique),
      frequence_cardiaque: toNullableNumber(req.body.frequenceCardiaque),
      saturation_o2: toNullableNumber(req.body.saturationOxygene),
      glycemie: toNullableNumber(req.body.glycemie),
      frequence_respiratoire: toNullableNumber(req.body.frequenceRespiratoire),
      note: typeof req.body.note === 'string' ? req.body.note.trim() : null
    };

    const autresChamps = normalizeCustomFields(req.body.custom_fields);

    const [result] = await pool.query(
      `INSERT INTO pre_consultations (
        patient_id,
        created_by,
        taille_cm,
        poids_kg,
        temperature_c,
        tension_systolique,
        tension_diastolique,
        frequence_cardiaque,
        saturation_o2,
        glycemie,
        frequence_respiratoire,
        note,
        autres_champs,
        created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        id,
        req.user.id || null,
        payload.taille_cm,
        payload.poids_kg,
        payload.temperature_c,
        payload.tension_systolique,
        payload.tension_diastolique,
        payload.frequence_cardiaque,
        payload.saturation_o2,
        payload.glycemie,
        payload.frequence_respiratoire,
        payload.note || null,
        autresChamps ? JSON.stringify(autresChamps) : null
      ]
    );

    res.status(201).json({ message: 'Pré-consultation enregistrée', id: result.insertId });
  } catch (error) {
    console.error('Erreur création pré-consultation:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Récupérer la dernière pré-consultation d'un patient
app.get('/api/hopital/patient/:id/pre-consultations/latest', authenticateToken, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ error: 'Base de données non connectée' });
  }
  if (!['medecin', 'infirmier', 'admin'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Accès réservé aux professionnels' });
  }

  try {
    const { id } = req.params;
    const [exists] = await pool.query('SELECT id FROM patients WHERE id = ?', [id]);
    if (exists.length === 0) {
      return res.status(404).json({ error: 'Patient non trouvé' });
    }

    const [rows] = await pool.query(
      `SELECT 
        id,
        patient_id,
        taille_cm,
        poids_kg,
        temperature_c,
        tension_systolique,
        tension_diastolique,
        frequence_cardiaque,
        saturation_o2,
        glycemie,
        frequence_respiratoire,
        note,
        autres_champs,
        created_at
      FROM pre_consultations
      WHERE patient_id = ?
      ORDER BY created_at DESC
      LIMIT 1`,
      [id]
    );

    if (rows.length === 0) {
      return res.json(null);
    }

    const record = rows[0];
    if (record.autres_champs) {
      try {
        record.autres_champs = JSON.parse(record.autres_champs);
      } catch {
        record.autres_champs = null;
      }
    }

    res.json(record);
  } catch (error) {
    console.error('Erreur récupération pré-consultation:', error);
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
        VALUES (?, ?, ?, ?, NOW())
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

    // Champs autorisés
    const patientFields = ['nom', 'prenom', 'civilite', 'date_naissance', 'sexe', 'telephone', 'adresse', 'ville'];
    const medicalFields = ['groupe_sanguin', 'poids', 'taille'];

    if (![...patientFields, ...medicalFields].includes(field)) {
      return res.status(400).json({ error: 'Champ non autorisé' });
    }

    // Récupérer l'id du patient
    const [patientRows] = await pool.query('SELECT id FROM patients WHERE user_id = ?', [req.user.id]);
    if (patientRows.length === 0) {
      return res.status(404).json({ error: 'Patient non trouvé' });
    }
    const patientId = patientRows[0].id;

    if (patientFields.includes(field)) {
      // Mettre à jour la table patients
      await pool.query(
        `UPDATE patients SET ${field} = ?, updated_at = NOW() WHERE id = ?`,
        [value, patientId]
      );
    } else {
      // Mettre à jour la table donnees_medicales
      const [exists] = await pool.query('SELECT id FROM donnees_medicales WHERE patient_id = ?', [patientId]);
      if (exists.length > 0) {
        await pool.query(
          `UPDATE donnees_medicales SET ${field} = ?, updated_at = NOW() WHERE patient_id = ?`,
          [value, patientId]
        );
      } else {
        // Insérer la ligne si elle n'existe pas encore
        const initialValues = { groupe_sanguin: null, poids: null, taille: null, [field]: value };
        await pool.query(
          'INSERT INTO donnees_medicales (patient_id, groupe_sanguin, poids, taille, created_at) VALUES (?, ?, ?, ?, NOW())',
          [patientId, initialValues.groupe_sanguin, initialValues.poids, initialValues.taille]
        );
      }
    }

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
// ROUTES PATIENTS - PHOTOS
// ========================================

// Upload photo de profil
app.post('/api/patients/upload-photo', authenticateToken, uploadDocument.single('photo'), async (req, res) => {
  if (!pool) {
    return res.status(500).json({ error: 'Base de données non connectée' });
  }

  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Aucune photo fournie' });
    }

    console.log('📸 Upload photo de profil:', req.file.filename);

    // Chemin et URL sous uploads/document
    const storedRelativePath = `/uploads/document/${req.file.filename}`;

    // Récupérer le patient_id courant
    const [patientRows] = await pool.query('SELECT id FROM patients WHERE user_id = ?', [req.user.id]);
    let patientId = null;
    if (patientRows.length > 0) {
      patientId = patientRows[0].id;
    } else {
      // Créer un patient minimal si absent
      const [insertPatient] = await pool.query(
        'INSERT INTO patients (user_id, nom, prenom) VALUES (?, ?, ?)',
        [req.user.id, 'Utilisateur', 'Nouveau']
      );
      patientId = insertPatient.insertId;
    }

    // Déterminer les métadonnées
    const originalName = req.file.originalname || 'photo_profil';
    const filename = req.file.filename;
    const mimeType = req.file.mimetype;
    const fileSize = req.file.size;
    const fileType = mimeType && mimeType.startsWith('image/') ? 'image' : 'fichier';

    // Soft-close anciens documents photo_profil
    await pool.query(
      'UPDATE documents SET statut = "Supprimé" WHERE patient_id = ? AND type = ? AND sous_type = ? AND statut = "Actif"',
      [patientId, 'photo_profil', 'avatar']
    );

    // Insérer dans la table documents
    const [docInsert] = await pool.query(
      `INSERT INTO documents (
        patient_id, type, nom, fichier, image, type_fichier, sous_type, taille_fichier, mime_type, statut, date_upload, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Actif', NOW(), NOW(), NOW())`,
      [
        patientId,
        'photo_profil', // type
        originalName,   // nom
        filename,       // fichier
        storedRelativePath, // image (chemin relatif servi par /uploads)
        fileType,       // type_fichier
        'avatar',       // sous_type
        fileSize,       // taille_fichier
        mimeType        // mime_type
      ]
    );

    // Mettre à jour aussi la colonne patients.photo pour compatibilité
    await pool.query('UPDATE patients SET photo = ?, updated_at = NOW() WHERE id = ?', [storedRelativePath, patientId]);

    console.log('✅ Photo stockée et document créé:', docInsert.insertId);

    res.json({
      success: true,
      message: 'Photo de profil uploadée avec succès',
      photoUrl: storedRelativePath,
      filename: filename,
      documentId: docInsert.insertId
    });

  } catch (error) {
    console.error('Erreur upload photo:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Récupérer la photo de profil
app.get('/api/patients/photo', authenticateToken, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ error: 'Base de données non connectée' });
  }

  try {
    const [patients] = await pool.query(
      'SELECT photo FROM patients WHERE user_id = ?',
      [req.user.id]
    );

    if (patients.length === 0) {
      return res.status(404).json({ error: 'Patient non trouvé' });
    }

    const patient = patients[0];
    res.json({
      success: true,
      photo: patient.photo,
      hasPhoto: !!patient.photo
    });

  } catch (error) {
    console.error('Erreur récupération photo:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ========================================
// ROUTES DOCUMENTS
// ========================================

// Upload fichier document (multipart/form-data)
app.post('/api/documents/upload-file', authenticateToken, uploadDocument.single('file'), async (req, res) => {
  if (!pool) {
    return res.status(500).json({ error: 'Base de données non connectée' });
  }

  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Aucun fichier fourni' });
    }

    console.log('📁 Upload document:', req.file.filename);

    // Récupérer l'ID du patient
    const [patientRows] = await pool.query('SELECT id FROM patients WHERE user_id = ?', [req.user.id]);
    if (patientRows.length === 0) {
      return res.status(404).json({ error: 'Patient non trouvé' });
    }
    const patientId = patientRows[0].id;

    // Construire le chemin relatif complet
    const storedRelativePath = `/uploads/document/${req.file.filename}`;
    const publicUrl = `${req.protocol}://${req.get('host')}${storedRelativePath}`;
    
    console.log('📁 Chemin relatif stocké:', storedRelativePath);
    console.log('🌐 URL publique:', publicUrl);
    console.log('📏 Longueur du chemin:', storedRelativePath.length);

    // Récupérer les données du formulaire
    const {
      type = 'piece_identite',
      sous_type = 'document',
      nom,
      numero,
      date_delivrance,
      date_expiration
    } = req.body;

    // Déterminer le type de fichier
    const fileType = req.file.mimetype.startsWith('image/') ? 'image' : 'pdf';
    const fileName = nom || req.file.originalname || `document_${Date.now()}`;
    
    // Validation des extensions
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.pdf'];
    const fileExtension = path.extname(req.file.originalname).toLowerCase();
    if (!allowedExtensions.includes(fileExtension)) {
      return res.status(400).json({ 
        error: 'Extension de fichier non autorisée', 
        allowed: allowedExtensions,
        received: fileExtension
      });
    }

    // Soft delete des anciens documents du même type et sous_type
    await pool.query(
      'UPDATE documents SET statut = "Supprimé" WHERE patient_id = ? AND type = ? AND sous_type = ? AND statut = "Actif"',
      [patientId, type, sous_type]
    );

    // Insérer le nouveau document
    const [result] = await pool.query(
      `INSERT INTO documents (
        patient_id, type, nom, numero, date_delivrance, date_expiration,
        fichier, image, type_fichier, sous_type, taille_fichier, mime_type,
        statut, date_upload, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW(), NOW())`,
      [
        patientId,
        type,
        fileName,
        numero || null,
        date_delivrance || null,
        date_expiration || null,
        req.file.filename, // nom du fichier sur disque
        storedRelativePath, // chemin relatif pour l'URL
        fileType,
        sous_type,
        req.file.size,
        req.file.mimetype,
        'Actif'
      ]
    );

    console.log('✅ Document uploadé et enregistré:', result.insertId);
    console.log('📊 Données sauvegardées:');
    console.log('  - fichier:', req.file.filename);
    console.log('  - image:', storedRelativePath);
    console.log('  - type:', fileType);
    console.log('  - sous_type:', sous_type);

    res.json({
      success: true,
      message: 'Document uploadé avec succès',
      documentId: result.insertId,
      image: storedRelativePath,
      publicUrl: publicUrl,
      filename: req.file.filename,
      fileType: fileType,
      sousType: sous_type,
      debug: {
        pathLength: storedRelativePath.length,
        fullPath: storedRelativePath,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype
      }
    });

  } catch (error) {
    console.error('Erreur upload document:', error);
    res.status(500).json({ error: 'Erreur serveur lors de l\'upload' });
  }
});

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
      console.log(`📍 URL locale:http://localhost:${PORT}`);
      console.log(`📱 URL mobile:http://192.168.1.36:${PORT}`);
      console.log(`📊 Base de données: ${dbConfig.database}`);
      console.log('');  
      console.log('🧪 ROUTES DISPONIBLES:');
      console.log(`GET  ${PORT}/api/test`);
      console.log(`POST ${PORT}/api/auth/login`);
      console.log(`POST ${PORT}/api/auth/register-patient`);
      console.log(`GET  ${PORT}/api/patient/profil (protégé)`);
      console.log(`PUT  ${PORT}/api/patient/profil (protégé)`);
      console.log(`PATCH ${PORT}/api/patient/field (protégé)`);
      console.log(`GET  ${PORT}/api/patient/consultations (protégé)`);
      console.log(`GET  ${PORT}/api/patient/ordonnances (protégé)`);
      console.log(`GET  ${PORT}/api/patient/vaccins (protégé)`);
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