-- ========================================
-- AJOUT TABLE PROFESSIONNELS + SEED USERS
-- ========================================
USE carnet_sante;

-- 1) Étendre l'ENUM des rôles pour ajouter 'infirmier'
ALTER TABLE users
  MODIFY COLUMN role ENUM('patient', 'medecin', 'infirmier', 'admin') DEFAULT 'patient';

-- 2) Créer la table des professionnels de santé
CREATE TABLE IF NOT EXISTS professionnels (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  role ENUM('medecin','infirmier') NOT NULL,
  nom VARCHAR(100) NOT NULL,
  prenom VARCHAR(100) NOT NULL,
  specialite VARCHAR(150),
  matricule VARCHAR(100),
  service VARCHAR(150),
  hopital VARCHAR(200),
  telephone VARCHAR(20),
  photo VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3) Insérer un médecin et un infirmier fictifs
-- Mot de passe hashé pour 'password' (bcrypt $2a$10$...)
-- Hash utilisé: $2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi

INSERT IGNORE INTO users (email, password, role) VALUES
('medecin.demo@hopital.ci', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'medecin'),
('infirmier.demo@hopital.ci', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'infirmier');

-- Récupérer les IDs créés
SET @medecin_user_id = (SELECT id FROM users WHERE email = 'medecin.demo@hopital.ci' LIMIT 1);
SET @infirmier_user_id = (SELECT id FROM users WHERE email = 'infirmier.demo@hopital.ci' LIMIT 1);

-- Insérer les profils professionnels
INSERT IGNORE INTO professionnels (user_id, role, nom, prenom, specialite, matricule, service, hopital, telephone)
VALUES
(@medecin_user_id, 'medecin', 'Kouassi', 'Marc', 'Cardiologie', 'MD-2025-001', 'Cardiologie', 'CHU de Cocody', '+225 07 01 02 03'),
(@infirmier_user_id, 'infirmier', 'Traoré', 'Aïcha', NULL, 'INF-2025-042', 'Urgences', 'CHU de Treichville', '+225 07 09 08 07');

-- ========================================
-- FIN
-- ========================================

