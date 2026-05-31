const express = require('express');
const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');
const { authenticateToken } = require('../middlewares/auth');
const { getPool } = require('../db');

const router = express.Router();

// ── Stockage multer ─────────────────────────────────────────────────────��────
const uploadDir = path.join(__dirname, '..', 'uploads', 'documents');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename:    (_req, file, cb) => {
    const ext  = path.extname(file.originalname);
    const name = `${Date.now()}_${Math.random().toString(36).slice(2)}${ext}`;
    cb(null, name);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB max
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    cb(null, allowed.includes(file.mimetype));
  },
});

// ── POST /api/documents/upload  (multipart/form-data) ────────────────────────
router.post('/upload', authenticateToken, upload.single('file'), async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(500).json({ error: 'Base de données non connectée' });

  if (!req.file) return res.status(400).json({ error: 'Aucun fichier reçu' });

  try {
    const { patient_id, type, sous_type, nom } = req.body;

    if (!patient_id) return res.status(400).json({ error: 'patient_id requis' });

    // Vérifie que le patient appartient à l'utilisateur connecté
    const [patient] = await pool.query(
      'SELECT id FROM patients WHERE id = ? AND user_id = ?',
      [patient_id, req.user.id]
    );
    if (patient.length === 0) return res.status(403).json({ error: 'Accès non autorisé' });

    // Désactive l'ancienne version du même type/sous_type
    await pool.query(
      `UPDATE documents_patients SET statut = 'Supprime' WHERE patient_id = ? AND type_document = ? AND sous_type = ?`,
      [patient_id, type, sous_type]
    );

    const imagePath = `/uploads/documents/${req.file.filename}`;

    const [result] = await pool.query(
      `INSERT INTO documents_patients
         (patient_id, type_document, nom_document, nom_fichier, chemin_fichier,
          image, type_fichier, sous_type, taille_fichier, mime_type, statut)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Actif')`,
      [
        patient_id,
        type       || 'autre',
        nom        || req.file.originalname,
        req.file.filename,
        imagePath,
        imagePath,
        req.file.mimetype.startsWith('image/') ? 'image' : 'pdf',
        sous_type  || 'document',
        req.file.size,
        req.file.mimetype,
      ]
    );

    res.json({ id: result.insertId, path: imagePath, message: 'Document uploadé avec succès' });
  } catch (error) {
    // Supprime le fichier si l'insertion DB échoue
    if (req.file) fs.unlink(req.file.path, () => {});
    console.error('Erreur upload document:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ── GET /api/documents/patient/:patientId ────────────────────────────────────
router.get('/patient/:patientId', authenticateToken, async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(500).json({ error: 'Base de données non connectée' });
  try {
    const { patientId } = req.params;
    const [patient] = await pool.query(
      'SELECT id FROM patients WHERE id = ? AND user_id = ?',
      [patientId, req.user.id]
    );
    if (patient.length === 0) return res.status(403).json({ error: 'Accès non autorisé' });

    const [rows] = await pool.query(
      `SELECT id, type_document AS type, nom_document AS nom,
              nom_fichier AS fichier, image, type_fichier,
              sous_type, taille_fichier, mime_type, statut, date_upload, created_at
       FROM documents_patients
       WHERE patient_id = ? AND statut = 'Actif'
       ORDER BY date_upload DESC`,
      [patientId]
    );
    res.json(rows);
  } catch (error) {
    console.error('Erreur récupération documents:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ── DELETE /api/documents/:documentId ───────────────────────────────────────
router.delete('/:documentId', authenticateToken, async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(500).json({ error: 'Base de données non connectée' });
  try {
    const [doc] = await pool.query(
      `SELECT d.id, d.chemin_fichier FROM documents_patients d
       JOIN patients p ON d.patient_id = p.id
       WHERE d.id = ? AND p.user_id = ?`,
      [req.params.documentId, req.user.id]
    );
    if (doc.length === 0) return res.status(403).json({ error: 'Accès non autorisé' });

    // Soft-delete en DB
    await pool.query(
      `UPDATE documents_patients SET statut = 'Supprime' WHERE id = ?`,
      [req.params.documentId]
    );

    // Supprime le fichier physique
    const filePath = path.join(__dirname, '..', doc[0].chemin_fichier);
    fs.unlink(filePath, () => {}); // silencieux si déjà supprimé

    res.json({ message: 'Document supprimé avec succès' });
  } catch (error) {
    console.error('Erreur suppression document:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
