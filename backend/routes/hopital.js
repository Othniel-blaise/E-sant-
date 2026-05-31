const express = require('express');
const { authenticateHospitalStaff } = require('../middlewares/auth');
const { getPool } = require('../db');

const router = express.Router();

// GET /api/hopital/stats
router.get('/stats', authenticateHospitalStaff, async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(500).json({ error: 'Base de données non connectée' });
  try {
    const today = new Date().toISOString().slice(0, 10);

    const [[{ patients_jour }]] = await pool.query(
      `SELECT COUNT(DISTINCT patient_id) AS patients_jour FROM consultations WHERE DATE(date_consultation) = ?`,
      [today]
    );
    const [[{ alertes_medicales }]] = await pool.query(
      `SELECT COUNT(*) AS alertes_medicales FROM ordonnances WHERE statut = 'Active'`
    );
    const [patients_recents] = await pool.query(
      `SELECT p.id, p.nom, p.prenom, p.telephone,
              MAX(c.date_consultation) AS derniere_consultation,
              c.specialite AS service
       FROM consultations c
       JOIN patients p ON c.patient_id = p.id
       GROUP BY p.id, p.nom, p.prenom, p.telephone, c.specialite
       ORDER BY derniere_consultation DESC
       LIMIT 10`
    );

    res.json({ patients_jour, alertes_medicales, patients_recents });
  } catch (error) {
    console.error('Erreur stats hôpital:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// GET /api/hopital/patients/:id
router.get('/patients/:id', authenticateHospitalStaff, async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(500).json({ error: 'Base de données non connectée' });
  try {
    const [rows] = await pool.query(
      `SELECT id AS patient_id, nom, prenom, sexe, date_naissance,
              telephone, adresse, ville, photo,
              groupe_sanguin, taille, poids
       FROM patients WHERE id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Patient non trouvé' });
    res.json(rows[0]);
  } catch (error) {
    console.error('Erreur fiche patient:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// GET /api/hopital/consultations/patient/:id
router.get('/consultations/patient/:id', authenticateHospitalStaff, async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(500).json({ error: 'Base de données non connectée' });
  try {
    const [rows] = await pool.query(
      `SELECT id, patient_id, date_consultation, medecin, specialite,
              hopital_cabinet AS hopital, motif, diagnostic, traitement, notes
       FROM consultations WHERE patient_id = ? ORDER BY date_consultation DESC`,
      [req.params.id]
    );
    res.json(rows);
  } catch (error) {
    console.error('Erreur consultations patient:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// GET /api/hopital/patient/:id/donnees-medicales
router.get('/patient/:id/donnees-medicales', authenticateHospitalStaff, async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(500).json({ error: 'Base de données non connectée' });
  try {
    const [rows] = await pool.query(
      'SELECT groupe_sanguin, taille, poids FROM patients WHERE id = ?',
      [req.params.id]
    );
    res.json(rows[0] || {});
  } catch (error) {
    console.error('Erreur données médicales patient:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// GET /api/hopital/patient/:id/allergies
router.get('/patient/:id/allergies', authenticateHospitalStaff, async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(500).json({ error: 'Base de données non connectée' });
  try {
    const [rows] = await pool.query(
      'SELECT id, allergene, type_allergie, gravite, symptomes, traitement FROM allergies WHERE patient_id = ? ORDER BY gravite DESC',
      [req.params.id]
    );
    res.json(rows);
  } catch (error) {
    console.error('Erreur allergies patient:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// GET /api/hopital/patient/:id/ordonnances
router.get('/patient/:id/ordonnances', authenticateHospitalStaff, async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(500).json({ error: 'Base de données non connectée' });
  try {
    const [rows] = await pool.query(
      `SELECT id, date_ordonnance, medecin, specialite, fichier_pdf, statut
       FROM ordonnances WHERE patient_id = ? ORDER BY date_ordonnance DESC`,
      [req.params.id]
    );
    res.json(rows);
  } catch (error) {
    console.error('Erreur ordonnances patient:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// POST /api/hopital/consultations
router.post('/consultations', authenticateHospitalStaff, async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(500).json({ error: 'Base de données non connectée' });
  try {
    const { patient_id, date_consultation, motif, specialite, hopital } = req.body;
    if (!patient_id) return res.status(400).json({ error: 'patient_id requis' });

    const [patient] = await pool.query('SELECT id FROM patients WHERE id = ?', [patient_id]);
    if (patient.length === 0) return res.status(404).json({ error: 'Patient non trouvé' });

    const medecinNom = req.user.nom
      ? `${req.user.prenom || ''} ${req.user.nom}`.trim()
      : req.user.email;

    const { diagnostic, traitement, notes, donnees_specifiques } = req.body;

    const [result] = await pool.query(
      `INSERT INTO consultations
         (patient_id, date_consultation, medecin, specialite, hopital_cabinet, motif, diagnostic, traitement, notes, donnees_specifiques)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        patient_id,
        date_consultation || new Date().toISOString(),
        medecinNom,
        specialite || null,
        hopital    || null,
        motif      || 'Consultation',
        diagnostic || null,
        traitement || null,
        notes      || null,
        donnees_specifiques ? JSON.stringify(donnees_specifiques) : null,
      ]
    );

    res.status(201).json({ id: result.insertId, message: 'Consultation créée' });
  } catch (error) {
    console.error('Erreur création consultation:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
