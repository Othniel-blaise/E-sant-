-- Migration : ajouter les champs spécialité au tableau consultations
-- À exécuter une seule fois dans phpMyAdmin ou MySQL

ALTER TABLE consultations
  ADD COLUMN donnees_specifiques JSON NULL COMMENT 'Données cliniques spécifiques à la spécialité' AFTER notes;
