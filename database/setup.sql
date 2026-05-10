-- Script de configuration de la base de données
-- À exécuter dans phpMyAdmin ou MySQL Workbench

-- 1. Créer la base de données
CREATE DATABASE IF NOT EXISTS carnet_sante;
USE carnet_sante;

-- 2. Vérifier que les tables existent
SHOW TABLES;

-- 3. Vérifier la structure de la table vaccins
DESCRIBE vaccins;

-- 4. Si la table vaccins n'existe pas ou a une structure incorrecte, la recréer :
DROP TABLE IF EXISTS vaccins;

CREATE TABLE vaccins (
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
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 5. Vérifier la structure mise à jour
DESCRIBE vaccins;
