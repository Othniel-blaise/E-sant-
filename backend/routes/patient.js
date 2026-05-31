const express = require('express');
const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');
const { authenticateToken } = require('../middlewares/auth');
const { getPool } = require('../db');

const router = express.Router();

// ── Multer pour la photo de profil ───────────────────────────────────────────
const photoDir = path.join(__dirname, '..', 'uploads', 'photos');
if (!fs.existsSync(photoDir)) fs.mkdirSync(photoDir, { recursive: true });

const photoUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, photoDir),
    filename:    (_req, _file, cb) => cb(null, `${Date.now()}_${Math.random().toString(36).slice(2)}.jpg`),
  }),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => cb(null, file.mimetype.startsWith('image/')),
});

// ── POST /api/patients/upload-photo ─────────────────────────────────────────
router.post('/upload-photo', authenticateToken, photoUpload.single('photo'), async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(500).json({ error: 'Base de données non connectée' });
  if (!req.file) return res.status(400).json({ error: 'Aucune image reçue' });

  try {
    const photoPath = `/uploads/photos/${req.file.filename}`;

    // Récupère l'ancienne photo pour la supprimer
    const [rows] = await pool.query('SELECT photo FROM patients WHERE user_id = ?', [req.user.id]);
    if (rows[0]?.photo) {
      const old = path.join(__dirname, '..', rows[0].photo);
      fs.unlink(old, () => {});
    }

    await pool.query(
      'UPDATE patients SET photo = ?, updated_at = NOW() WHERE user_id = ?',
      [photoPath, req.user.id]
    );

    res.json({ photo: photoPath, message: 'Photo mise à jour avec succès' });
  } catch (error) {
    if (req.file) fs.unlink(req.file.path, () => {});
    console.error('Erreur upload photo:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Récupère l'id du patient depuis l'id user
async function getPatientId(pool, userId) {
  const [rows] = await pool.query('SELECT id FROM patients WHERE user_id = ?', [userId]);
  return rows.length ? rows[0].id : null;
}

// GET /api/patient/profil
router.get('/profil', authenticateToken, async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(500).json({ error: 'Base de données non connectée' });
  try {
    const [rows] = await pool.query(
      `SELECT id AS patient_id, nom, prenom, civilite, date_naissance, sexe,
              telephone, adresse, ville, groupe_sanguin, taille, poids,
              created_at, updated_at
       FROM patients WHERE user_id = ?`,
      [req.user.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Patient non trouvé' });
    res.json(rows[0]);
  } catch (error) {
    console.error('Erreur profil:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// PUT /api/patient/profil
router.put('/profil', authenticateToken, async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(500).json({ error: 'Base de données non connectée' });
  try {
    const { nom, prenom, civilite, date_naissance, sexe, telephone, adresse, ville, groupe_sanguin, poids, taille } = req.body;
    const [rows] = await pool.query('SELECT id FROM patients WHERE user_id = ?', [req.user.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Patient non trouvé' });

    await pool.query(
      `UPDATE patients SET nom=?, prenom=?, civilite=?, date_naissance=?, sexe=?,
       telephone=?, adresse=?, ville=?, groupe_sanguin=?, poids=?, taille=?, updated_at=NOW()
       WHERE id=?`,
      [nom, prenom, civilite, date_naissance || null, sexe || null,
       telephone, adresse, ville, groupe_sanguin || null, poids || null, taille || null, rows[0].id]
    );
    res.json({ message: 'Profil mis à jour avec succès' });
  } catch (error) {
    console.error('Erreur mise à jour profil:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// PATCH /api/patient/field
router.patch('/field', authenticateToken, async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(500).json({ error: 'Base de données non connectée' });
  try {
    const { field, value } = req.body;
    const allowed = ['nom', 'prenom', 'civilite', 'date_naissance', 'sexe',
                     'telephone', 'adresse', 'ville', 'groupe_sanguin', 'poids', 'taille'];
    if (!allowed.includes(field)) return res.status(400).json({ error: 'Champ non autorisé' });

    await pool.query(
      `UPDATE patients SET ${field}=?, updated_at=NOW() WHERE user_id=?`,
      [value || null, req.user.id]
    );
    res.json({ message: 'Champ mis à jour avec succès' });
  } catch (error) {
    console.error('Erreur mise à jour champ:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// GET /api/patient/donnees-medicales
router.get('/donnees-medicales', authenticateToken, async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(500).json({ error: 'Base de données non connectée' });
  try {
    const [rows] = await pool.query(
      'SELECT groupe_sanguin, taille, poids FROM patients WHERE user_id = ?',
      [req.user.id]
    );
    res.json(rows[0] || {});
  } catch (error) {
    console.error('Erreur données médicales:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// GET /api/patient/consultations
router.get('/consultations', authenticateToken, async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(500).json({ error: 'Base de données non connectée' });
  try {
    const patientId = await getPatientId(pool, req.user.id);
    if (!patientId) return res.json([]);
    const [rows] = await pool.query(
      `SELECT id, date_consultation, medecin, specialite, hopital_cabinet AS hopital, motif
       FROM consultations WHERE patient_id = ? ORDER BY date_consultation DESC`,
      [patientId]
    );
    res.json(rows);
  } catch (error) {
    console.error('Erreur consultations:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// GET /api/patient/ordonnances
router.get('/ordonnances', authenticateToken, async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(500).json({ error: 'Base de données non connectée' });
  try {
    const patientId = await getPatientId(pool, req.user.id);
    if (!patientId) return res.json([]);
    const [rows] = await pool.query(
      `SELECT id, date_ordonnance, medecin, specialite, fichier_pdf, statut
       FROM ordonnances WHERE patient_id = ? ORDER BY date_ordonnance DESC`,
      [patientId]
    );
    res.json(rows);
  } catch (error) {
    console.error('Erreur ordonnances:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// GET /api/patient/vaccins
router.get('/vaccins', authenticateToken, async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(500).json({ error: 'Base de données non connectée' });
  try {
    const patientId = await getPatientId(pool, req.user.id);
    if (!patientId) return res.json([]);
    const [rows] = await pool.query(
      `SELECT id, nom, date_vaccin AS date_vaccination, prochain_rappel, medecin, lieu
       FROM vaccins WHERE patient_id = ? ORDER BY date_vaccin DESC`,
      [patientId]
    );
    res.json(rows);
  } catch (error) {
    console.error('Erreur vaccins:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// GET /api/patient/allergies
router.get('/allergies', authenticateToken, async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(500).json({ error: 'Base de données non connectée' });
  try {
    const patientId = await getPatientId(pool, req.user.id);
    if (!patientId) return res.json([]);
    const [rows] = await pool.query(
      'SELECT id, allergene, type_allergie, gravite, symptomes, traitement FROM allergies WHERE patient_id = ? ORDER BY id DESC',
      [patientId]
    );
    res.json(rows);
  } catch (error) {
    console.error('Erreur allergies:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// POST /api/patient/allergies
router.post('/allergies', authenticateToken, async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(500).json({ error: 'Base de données non connectée' });
  try {
    const patientId = await getPatientId(pool, req.user.id);
    if (!patientId) return res.status(404).json({ error: 'Patient non trouvé' });
    const { allergene, type_allergie, gravite, symptomes, traitement } = req.body;
    const [result] = await pool.query(
      'INSERT INTO allergies (patient_id, allergene, type_allergie, gravite, symptomes, traitement) VALUES (?, ?, ?, ?, ?, ?)',
      [patientId, allergene, type_allergie, gravite, symptomes, traitement]
    );
    res.status(201).json({ id: result.insertId, message: 'Allergie ajoutée' });
  } catch (error) {
    console.error('Erreur ajout allergie:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// GET /api/patient/medicaments
router.get('/medicaments', authenticateToken, async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(500).json({ error: 'Base de données non connectée' });
  try {
    const patientId = await getPatientId(pool, req.user.id);
    if (!patientId) return res.json([]);
    const [rows] = await pool.query(
      `SELECT id, nom, dosage, frequence, duree, debut_traitement, fin_traitement, indication, statut
       FROM medicaments WHERE patient_id = ? ORDER BY debut_traitement DESC`,
      [patientId]
    );
    res.json(rows);
  } catch (error) {
    console.error('Erreur médicaments:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// GET /api/patient/operations
router.get('/operations', authenticateToken, async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(500).json({ error: 'Base de données non connectée' });
  try {
    const patientId = await getPatientId(pool, req.user.id);
    if (!patientId) return res.json([]);
    const [rows] = await pool.query(
      `SELECT id, nom_operation, date_operation, medecin, hopital, type_operation, complications, suites_operatoires
       FROM operations WHERE patient_id = ? ORDER BY date_operation DESC`,
      [patientId]
    );
    res.json(rows);
  } catch (error) {
    console.error('Erreur opérations:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// GET /api/patient/contacts-urgence
router.get('/contacts-urgence', authenticateToken, async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(500).json({ error: 'Base de données non connectée' });
  try {
    const patientId = await getPatientId(pool, req.user.id);
    if (!patientId) return res.json([]);
    const [rows] = await pool.query(
      'SELECT id, nom, prenom, relation, telephone, email, priorite FROM contacts_urgence WHERE patient_id = ? ORDER BY priorite ASC',
      [patientId]
    );
    res.json(rows);
  } catch (error) {
    console.error('Erreur contacts urgence:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// GET /api/patient/assurances
router.get('/assurances', authenticateToken, async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(500).json({ error: 'Base de données non connectée' });
  try {
    const patientId = await getPatientId(pool, req.user.id);
    if (!patientId) return res.json([]);
    const [rows] = await pool.query(
      'SELECT id, nom_assurance, numero_police, date_debut, date_fin, type_assurance, statut FROM assurances WHERE patient_id = ? ORDER BY date_debut DESC',
      [patientId]
    );
    res.json(rows);
  } catch (error) {
    console.error('Erreur assurances:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// GET /api/patient/carnet-complet
router.get('/carnet-complet', authenticateToken, async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(500).json({ error: 'Base de données non connectée' });
  try {
    const [patientRows] = await pool.query(
      `SELECT id AS patient_id, nom, prenom, civilite, date_naissance, sexe,
              telephone, adresse, ville, groupe_sanguin, taille, poids
       FROM patients WHERE user_id = ?`,
      [req.user.id]
    );
    if (patientRows.length === 0) return res.status(404).json({ error: 'Patient non trouvé' });
    const patientId = patientRows[0].patient_id;

    const [[consultations], [ordonnances], [vaccins], [allergies], [medicaments], [operations], [contacts], [assurances]] =
      await Promise.all([
        pool.query('SELECT * FROM consultations WHERE patient_id = ? ORDER BY date_consultation DESC', [patientId]),
        pool.query('SELECT * FROM ordonnances WHERE patient_id = ? ORDER BY date_ordonnance DESC', [patientId]),
        pool.query('SELECT * FROM vaccins WHERE patient_id = ? ORDER BY date_vaccin DESC', [patientId]),
        pool.query('SELECT * FROM allergies WHERE patient_id = ?', [patientId]),
        pool.query('SELECT * FROM medicaments WHERE patient_id = ? ORDER BY debut_traitement DESC', [patientId]),
        pool.query('SELECT * FROM operations WHERE patient_id = ? ORDER BY date_operation DESC', [patientId]),
        pool.query('SELECT * FROM contacts_urgence WHERE patient_id = ? ORDER BY priorite ASC', [patientId]),
        pool.query('SELECT * FROM assurances WHERE patient_id = ? ORDER BY date_debut DESC', [patientId]),
      ]);

    res.json({ patient: patientRows[0], consultations, ordonnances, vaccins, allergies, medicaments, operations, contacts_urgence: contacts, assurances });
  } catch (error) {
    console.error('Erreur carnet complet:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
