-- Script pour créer la table documents_patients
-- Exécuter ce script dans votre base de données MySQL

USE carnet_sante;

-- Créer la table documents_patients
CREATE TABLE IF NOT EXISTS documents_patients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    type_document ENUM('piece_identite', 'carte_assurance', 'justificatifs', 'autre') NOT NULL,
    nom_document VARCHAR(200) NOT NULL,
    nom_fichier VARCHAR(255) NOT NULL,
    chemin_fichier VARCHAR(500) NOT NULL,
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

-- Créer des index pour améliorer les performances
CREATE INDEX idx_documents_patient_id ON documents_patients(patient_id);
CREATE INDEX idx_documents_type ON documents_patients(type_document);
CREATE INDEX idx_documents_statut ON documents_patients(statut);
CREATE INDEX idx_documents_sous_type ON documents_patients(sous_type);

-- Afficher la structure de la table
DESCRIBE documents_patients;

-- Afficher un message de confirmation
SELECT 'Table documents_patients créée avec succès!' as message;
