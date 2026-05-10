# Configuration centralisée des APIs

Ce dossier contient la configuration centralisée de toutes les URLs d'API utilisées dans l'application.

## Fichier `api.js`

Ce fichier centralise toutes les URLs d'API pour éviter la duplication et faciliter la maintenance.

### Structure

```javascript
import { API_URL, API_SERVER, API_URLS } from '../constants/api';
```

### Variables disponibles

- `API_URL` : URL de base avec `/api` (172.20.10.3:3000/api)
- `API_SERVER` : URL du serveur sans `/api` (172.20.10.3:3000)
- `API_URLS` : Objet contenant toutes les URLs organisées par catégorie

### Utilisation

#### Import simple
```javascript
import { API_URL } from '../constants/api';
```

#### Import avec URLs organisées
```javascript
import { API_URLS } from '../constants/api';

// Utilisation
const loginUrl = API_URLS.AUTH.LOGIN;
const documentsUrl = API_URLS.DOCUMENTS.BY_PATIENT(patientId);
```

### Avantages

1. **Centralisation** : Un seul endroit pour modifier les URLs
2. **Maintenance** : Plus facile de changer l'environnement (dev/prod)
3. **Cohérence** : Évite les erreurs de typage dans les URLs
4. **Organisation** : URLs groupées par fonctionnalité

### Migration

Tous les fichiers utilisant `API_URL` ont été migrés vers cette configuration centralisée :

- `services/api.js`
- `services/documentService.js`
- `services/documentServiceUpdated.js`
- `test-carnet-crud.js`
- `test-cni-upload.js`
- `test-update-debug.js`

### Configuration par environnement

Pour changer l'environnement, modifiez uniquement les constantes dans `api.js` :

```javascript
// Développement
const API_BASE_URL = 'http://172.20.10.3:3000/api';

// Production
const API_BASE_URL = 'https://api.votre-domaine.com/api';
```
