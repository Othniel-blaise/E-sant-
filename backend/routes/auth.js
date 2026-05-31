const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getPool } = require('../db');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'votre_secret_jwt_super_securise';

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const pool = getPool();
  if (!pool) return res.status(500).json({ error: 'Base de données non connectée' });

  try {
    const [users] = await pool.query(
      `SELECT u.id, u.email, u.password, u.role,
              p.nom, p.prenom, p.photo, p.telephone
       FROM users u
       LEFT JOIN patients p ON u.id = p.user_id
       WHERE u.email = ?`,
      [email]
    );

    if (users.length === 0) return res.status(401).json({ error: 'Email ou mot de passe incorrect' });

    const user = users[0];
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) return res.status(401).json({ error: 'Email ou mot de passe incorrect' });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, nom: user.nom, prenom: user.prenom },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Connexion réussie',
      token,
      user: { id: user.id, email: user.email, nom: user.nom, prenom: user.prenom, photo: user.photo, telephone: user.telephone, role: user.role },
    });
  } catch (error) {
    console.error('Erreur login:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// POST /api/auth/register-patient
router.post('/register-patient', async (req, res) => {
  const {
    nom, prenom, numero, email, password,
    civilite, date_naissance, sexe,
    adresse, ville,
    groupe_sanguin, taille, poids,
  } = req.body;
  const pool = getPool();
  if (!pool) return res.status(500).json({ error: 'Base de données non connectée' });

  if (!email || !password) return res.status(400).json({ error: 'Email et mot de passe requis' });
  if (!nom || !prenom || !numero) return res.status(400).json({ error: 'Nom, prénom et téléphone requis' });

  try {
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) return res.status(400).json({ error: 'Cet email est déjà utilisé' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const [userResult] = await pool.query(
      'INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
      [email, hashedPassword, 'patient']
    );
    const userId = userResult.insertId;

    await pool.query(
      `INSERT INTO patients
         (user_id, nom, prenom, civilite, date_naissance, sexe,
          telephone, adresse, ville, groupe_sanguin, taille, poids)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        nom.trim(),
        prenom.trim(),
        civilite || 'Monsieur',
        date_naissance || null,
        sexe || null,
        numero,
        adresse || null,
        ville || null,
        groupe_sanguin || null,
        taille ? parseFloat(taille) : null,
        poids  ? parseFloat(poids)  : null,
      ]
    );

    res.status(201).json({ message: 'Inscription réussie', userId });
  } catch (error) {
    console.error('Erreur inscription:', error);
    res.status(500).json({ error: "Erreur serveur lors de l'inscription" });
  }
});

module.exports = router;
