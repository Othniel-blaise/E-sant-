# Guide de Migration - Table Documents

## 📋 Vue d'ensemble

Ce guide explique comment migrer de la table `documents_patients` vers la table `documents` existante.

## 🔄 Changements effectués

### 1. Table Documents Existante
La table `documents` existante a été étendue avec de nouvelles colonnes :

```sql
-- Colonnes ajoutées
ALTER TABLE documents 
ADD COLUMN image VARCHAR(500) NULL AFTER fichier,
ADD COLUMN type_fichier ENUM('image', 'pdf', 'document') DEFAULT 'document' AFTER image,
ADD COLUMN sous_type VARCHAR(50) DEFAULT 'document' AFTER type_fichier,
ADD COLUMN taille_fichier BIGINT NULL AFTER sous_type,
ADD COLUMN mime_type VARCHAR(100) NULL AFTER mime_type,
ADD COLUMN statut ENUM('Actif', 'Supprimé', 'En_attente') DEFAULT 'Actif' AFTER mime_type,
ADD COLUMN date_upload TIMESTAMP DEFAULT CURRENT_TIMESTAMP AFTER statut,
ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER date_upload;
```

### 2. Mapping des Colonnes

| Ancienne Table | Nouvelle Table | Description |
|----------------|----------------|-------------|
| `documents_patients` | `documents` | Nom de la table |
| `type_document` | `type` | Type de document |
| `nom_document` | `nom` | Nom du document |
| `nom_fichier` | `fichier` | Nom du fichier |
| `chemin_fichier` | `image` | Chemin vers l'image |
| `type_fichier` | `type_fichier` | Type de fichier |
| `sous_type` | `sous_type` | Sous-type |
| `taille_fichier` | `taille_fichier` | Taille du fichier |
| `mime_type` | `mime_type` | Type MIME |
| `statut` | `statut` | Statut du document |
| `date_upload` | `date_upload` | Date d'upload |

### 3. Types de Documents Supportés

```javascript
const documentTypes = [
  { value: 'piece_identite', label: 'Pièce d\'identité' },
  { value: 'carte_assurance', label: 'Carte d\'assurance' },
  { value: 'justificatifs', label: 'Justificatifs' },
  { value: 'autre', label: 'Autre' }
];
```

### 4. Sous-types par Type

#### Pièce d'identité
- `photo` : Photo d'identité
- `chip` : Image du chip
- `recto` : Recto du document
- `verso` : Verso du document

#### Carte d'assurance
- `recto` : Recto de la carte
- `verso` : Verso de la carte

#### Justificatifs / Autre
- `document` : Document générique

## 🚀 Étapes de Migration

### 1. Exécuter le Script SQL
```bash
# Dans MySQL
source database/update-documents-table.sql
```

### 2. Vérifier la Migration
```bash
# Tester la structure
node E-sante/test-documents-table.js
```

### 3. Mettre à Jour le Code
- Remplacer `documentService.js` par `documentServiceUpdated.js`
- Mettre à jour les imports dans les composants
- Tester les fonctionnalités d'upload

## 🔧 API Endpoints

### Upload Document
```http
POST /api/documents/upload
Content-Type: application/json
Authorization: Bearer <token>

{
  "patient_id": 1,
  "type": "piece_identite",
  "nom": "Photo CNI",
  "fichier": "photo_1234567890.jpg",
  "image": "/path/to/photo_1234567890.jpg",
  "type_fichier": "image",
  "sous_type": "photo",
  "taille_fichier": 1024,
  "mime_type": "image/jpeg"
}
```

### Récupérer Documents
```http
GET /api/documents/patient/1
Authorization: Bearer <token>
```

### Supprimer Document
```http
DELETE /api/documents/123
Authorization: Bearer <token>
```

## 📱 Utilisation dans l'App

### Service de Documents
```javascript
import { 
  uploadDocument, 
  getPatientDocuments, 
  getCNIImages 
} from '../services/documentServiceUpdated';

// Upload d'une image CNI
const result = await uploadCNIImage(patientId, 'photo', file);

// Récupérer les images CNI
const images = await getCNIImages(patientId);
```

### Vue CNI
```javascript
// Les images sont automatiquement chargées et affichées
// L'utilisateur peut cliquer pour importer de nouvelles images
```

## ✅ Avantages de la Migration

1. **Réutilisation** de la table existante
2. **Compatibilité** avec les données existantes
3. **Flexibilité** pour différents types de documents
4. **Performance** avec les index optimisés
5. **Sécurité** avec les vérifications d'accès

## 🐛 Dépannage

### Erreur "Colonne 'image' n'existe pas"
```sql
-- Exécuter le script de migration
source database/update-documents-table.sql
```

### Erreur "Table 'documents_patients' n'existe pas"
```javascript
// Utiliser le nouveau service
import { ... } from '../services/documentServiceUpdated';
```

### Images ne s'affichent pas
```javascript
// Vérifier que la colonne 'image' contient le bon chemin
console.log('Image path:', document.image);
```
