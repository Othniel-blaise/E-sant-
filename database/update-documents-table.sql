-- Script pour mettre à jour la table documents existante
-- Ajouter la colonne image pour stocker les liens vers les fichiers

USE carnet_sante;

-- Vérifier la structure actuelle de la table
DESCRIBE documents;

-- Ajouter la colonne image si elle n'existe pas
ALTER TABLE documents 
ADD COLUMN IF NOT EXISTS image VARCHAR(500) NULL AFTER fichier;

-- Ajouter des colonnes supplémentaires pour une meilleure gestion
ALTER TABLE documents 
ADD COLUMN IF NOT EXISTS type_fichier ENUM('image', 'pdf', 'document') DEFAULT 'document' AFTER image,
ADD COLUMN IF NOT EXISTS sous_type VARCHAR(50) DEFAULT 'document' AFTER type_fichier,
ADD COLUMN IF NOT EXISTS taille_fichier BIGINT NULL AFTER sous_type,
ADD COLUMN IF NOT EXISTS mime_type VARCHAR(100) NULL AFTER taille_fichier,
ADD COLUMN IF NOT EXISTS statut ENUM('Actif', 'Supprimé', 'En_attente') DEFAULT 'Actif' AFTER mime_type,
ADD COLUMN IF NOT EXISTS date_upload TIMESTAMP DEFAULT CURRENT_TIMESTAMP AFTER statut,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER date_upload;

-- Modifier la colonne type pour être plus flexible
ALTER TABLE documents 
MODIFY COLUMN type ENUM('piece_identite', 'carte_assurance', 'justificatifs', 'autre', 'Pièce d\'identité', 'Carte d\'assurance', 'Justificatifs', 'Autre') NOT NULL;

-- Créer des index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_documents_patient_id ON documents(patient_id);
CREATE INDEX IF NOT EXISTS idx_documents_type ON documents(type);
CREATE INDEX IF NOT EXISTS idx_documents_statut ON documents(statut);
CREATE INDEX IF NOT EXISTS idx_documents_sous_type ON documents(sous_type);

-- Afficher la nouvelle structure de la table
DESCRIBE documents;

-- Afficher un message de confirmation
SELECT 'Table documents mise à jour avec succès!' as message;
