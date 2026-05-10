-- ========================================
-- SCHEMA BASE DE DONNÉES - CARNET SANTÉ
-- ========================================

-- Créer la base de données
CREATE DATABASE IF NOT EXISTS carnet_sante;
USE carnet_sante;

-- ========================================
-- TABLE USERS
-- ========================================
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('patient', 'medecin', 'admin') DEFAULT 'patient',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ========================================
-- TABLE PATIENTS
-- ========================================
CREATE TABLE IF NOT EXISTS patients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    date_naissance DATE,
    sexe ENUM('Masculin', 'Féminin'),
    civilite ENUM('Monsieur', 'Madame', 'Mademoiselle') DEFAULT 'Monsieur',
    telephone VARCHAR(20),
    adresse TEXT,
    ville VARCHAR(100),
    code_postal VARCHAR(10),
    pays VARCHAR(100) DEFAULT 'Côte d\'Ivoire',
    photo VARCHAR(500),
    groupe_sanguin ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'),
    poids DECIMAL(5,2),
    taille DECIMAL(5,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ========================================
-- TABLE PRE_CONSULTATIONS
-- ========================================
CREATE TABLE IF NOT EXISTS pre_consultations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    created_by INT NULL,
    taille_cm DECIMAL(5,2),
    poids_kg DECIMAL(5,2),
    temperature_c DECIMAL(4,1),
    tension_systolique INT,
    tension_diastolique INT,
    frequence_cardiaque INT,
    saturation_o2 DECIMAL(5,2),
    glycemie DECIMAL(5,2),
    frequence_respiratoire INT,
    note TEXT,
    autres_champs JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- ========================================
-- TABLE CONSULTATIONS
-- ========================================
CREATE TABLE IF NOT EXISTS consultations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    date_consultation DATE NOT NULL,
    medecin VARCHAR(200) NOT NULL,
    specialite VARCHAR(100),
    hopital_cabinet VARCHAR(200),
    motif TEXT,
    diagnostic TEXT,
    traitement TEXT,
    ordonnance TEXT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

-- ========================================
-- TABLE ORDONNANCES
-- ========================================
CREATE TABLE IF NOT EXISTS ordonnances (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    date_ordonnance DATE NOT NULL,
    medecin VARCHAR(200) NOT NULL,
    specialite VARCHAR(100),
    fichier_pdf VARCHAR(500),
    statut ENUM('Active', 'Expirée', 'Suspendue') DEFAULT 'Active',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

-- ========================================
-- TABLE VACCINS
-- ========================================
CREATE TABLE IF NOT EXISTS vaccins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    nom VARCHAR(200) NOT NULL,
    date_vaccin DATE NOT NULL,
    prochain_rappel DATE,
    medecin VARCHAR(200),
    lieu VARCHAR(200),
    lot VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

-- ========================================
-- TABLE ALLERGIES
-- ========================================
CREATE TABLE IF NOT EXISTS allergies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    allergene VARCHAR(200) NOT NULL,
    type_allergie ENUM('Médicament', 'Aliment', 'Environnement', 'Contact', 'Autre'),
    gravite ENUM('Légère', 'Modérée', 'Sévère', 'Critique'),
    symptomes TEXT,
    traitement TEXT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

-- ========================================
-- TABLE MEDICAMENTS
-- ========================================
CREATE TABLE IF NOT EXISTS medicaments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    nom VARCHAR(200) NOT NULL,
    dosage VARCHAR(100),
    frequence VARCHAR(100),
    duree VARCHAR(100),
    debut_traitement DATE,
    fin_traitement DATE,
    medecin VARCHAR(200),
    indication TEXT,
    effets_secondaires TEXT,
    statut ENUM('Actif', 'Arrêté', 'Suspendu') DEFAULT 'Actif',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

-- ========================================
-- TABLE OPERATIONS
-- ========================================
CREATE TABLE IF NOT EXISTS operations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    nom_operation VARCHAR(300) NOT NULL,
    date_operation DATE NOT NULL,
    medecin VARCHAR(200),
    hopital VARCHAR(200),
    type_operation ENUM('Chirurgie', 'Intervention', 'Procédure', 'Autre'),
    complications TEXT,
    suites_operatoires TEXT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

-- ========================================
-- TABLE CONTACTS_URGENCE
-- ========================================
CREATE TABLE IF NOT EXISTS contacts_urgence (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    relation ENUM('Conjoint', 'Parent', 'Enfant', 'Frère/Sœur', 'Ami', 'Autre'),
    telephone VARCHAR(20) NOT NULL,
    email VARCHAR(255),
    adresse TEXT,
    priorite INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

-- ========================================
-- TABLE ASSURANCES
-- ========================================
CREATE TABLE IF NOT EXISTS assurances (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    nom_assurance VARCHAR(200) NOT NULL,
    numero_police VARCHAR(100),
    date_debut DATE,
    date_fin DATE,
    type_assurance ENUM('Maladie', 'Accident', 'Hospitalisation', 'Complémentaire', 'Autre'),
    statut ENUM('Active', 'Expirée', 'Suspendue') DEFAULT 'Active',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

-- ========================================
-- TABLE DOCUMENTS PATIENTS
-- ========================================
CREATE TABLE IF NOT EXISTS documents_patients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    type_document ENUM('piece_identite', 'carte_assurance', 'justificatifs', 'autre') NOT NULL,
    nom_document VARCHAR(200) NOT NULL,
    nom_fichier VARCHAR(255) NOT NULL,
    chemin_fichier VARCHAR(500) NOT NULL,
    image VARCHAR(500) NULL,
    type_fichier ENUM('image', 'pdf', 'document') NOT NULL,
    sous_type ENUM('photo', 'chip', 'document') DEFAULT 'document',
    taille_fichier BIGINT,
    mime_type VARCHAR(100),
    statut ENUM('Actif', 'Supprimé', 'En_attente') DEFAULT 'Actif',
    date_upload TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_modification TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

-- ========================================
-- INDEXES POUR PERFORMANCE
-- ========================================
CREATE INDEX idx_patients_user_id ON patients(user_id);
CREATE INDEX idx_consultations_patient_id ON consultations(patient_id);
CREATE INDEX idx_consultations_date ON consultations(date_consultation);
CREATE INDEX idx_ordonnances_patient_id ON ordonnances(patient_id);
CREATE INDEX idx_vaccins_patient_id ON vaccins(patient_id);
CREATE INDEX idx_vaccins_date ON vaccins(date_vaccin);
CREATE INDEX idx_allergies_patient_id ON allergies(patient_id);
CREATE INDEX idx_medicaments_patient_id ON medicaments(patient_id);
CREATE INDEX idx_operations_patient_id ON operations(patient_id);
CREATE INDEX idx_contacts_patient_id ON contacts_urgence(patient_id);
CREATE INDEX idx_assurances_patient_id ON assurances(patient_id);

-- ========================================
-- DONNÉES DE TEST (OPTIONNEL)
-- ========================================

-- Insérer un utilisateur de test
INSERT IGNORE INTO users (email, password, role) VALUES 
('test@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'patient');

-- Récupérer l'ID de l'utilisateur de test
SET @user_id = LAST_INSERT_ID();

-- Insérer un patient de test
INSERT IGNORE INTO patients (user_id, nom, prenom, date_naissance, sexe, civilite, telephone, ville) VALUES 
(@user_id, 'Dupont', 'Jean', '1990-05-15', 'Masculin', 'Monsieur', '+225 07 12 34 56', 'Abidjan');

-- Récupérer l'ID du patient de test
SET @patient_id = LAST_INSERT_ID();

-- Insérer des données de test
INSERT IGNORE INTO consultations (patient_id, date_consultation, medecin, specialite, hopital_cabinet, motif) VALUES 
(@patient_id, '2024-01-15', 'Dr. Martin', 'Médecine générale', 'Hôpital de Cocody', 'Contrôle de routine'),
(@patient_id, '2024-02-20', 'Dr. Kouassi', 'Cardiologie', 'Clinique du Plateau', 'Douleur thoracique');

INSERT IGNORE INTO ordonnances (patient_id, date_ordonnance, medecin, specialite, statut) VALUES 
(@patient_id, '2024-01-15', 'Dr. Martin', 'Médecine générale', 'Active'),
(@patient_id, '2024-02-20', 'Dr. Kouassi', 'Cardiologie', 'Active');

INSERT IGNORE INTO vaccins (patient_id, nom, date_vaccin, prochain_rappel, medecin, lieu) VALUES 
(@patient_id, 'COVID-19 (Pfizer)', '2023-12-01', '2024-12-01', 'Dr. Martin', 'Centre de santé de Cocody'),
(@patient_id, 'Tétanos', '2023-06-15', '2028-06-15', 'Dr. Martin', 'Centre de santé de Cocody');

-- ========================================
-- FIN DU SCHÉMA
-- ========================================
