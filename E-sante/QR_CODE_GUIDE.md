# Guide d'utilisation du QR Code Patient

## 📱 Vue d'ensemble

Le QR Code affiché sur la page d'accueil permet d'accéder rapidement aux informations du patient. Il peut être scanné par des professionnels de santé pour récupérer les données essentielles.

## 🔗 Types de liens supportés

### 1. Lien Web (Production)
```
https://e-carnet.app/patient-info?patientId=123
```
- **Usage** : Production, accessible depuis n'importe quel navigateur
- **Avantage** : Universel, fonctionne sur tous les appareils
- **Inconvénient** : Nécessite une connexion internet

### 2. Lien App (Deep Link)
```
e-carnet://patient-info?patientId=123
```
- **Usage** : Développement, ouvre directement l'application
- **Avantage** : Expérience native, plus rapide
- **Inconvénient** : Nécessite l'app installée

### 3. Lien Local (Développement)
```
http://localhost:3000/patient-info?patientId=123
```
- **Usage** : Développement local
- **Avantage** : Test rapide en local
- **Inconvénient** : Fonctionne uniquement en local

## 🏗️ Architecture

### Page d'information patient (`patient-info.tsx`)
- **Route** : `/patient-info?patientId={id}`
- **Fonction** : Affiche les informations du patient
- **Sécurité** : Vérification de l'ID patient
- **Données** : Récupérées via l'API patient

### QR Code sur l'accueil (`home.tsx`)
- **Génération** : Automatique avec l'ID du patient connecté
- **Contenu** : Lien vers la page d'information
- **Style** : Intégré dans le header

## 🔧 Configuration

### Variables d'environnement
```env
# URL de base pour les liens web
EXPO_PUBLIC_WEB_URL=https://e-carnet.app

# URL de base pour les liens locaux
EXPO_PUBLIC_LOCAL_URL=http://localhost:3000
```

### Deep Links (app.json)
```json
{
  "expo": {
    "scheme": "e-carnet",
    "web": {
      "bundler": "metro"
    }
  }
}
```

## 📱 Utilisation

### Pour le patient
1. **Afficher le QR Code** : Visible sur la page d'accueil
2. **Partager** : Le QR Code peut être partagé ou imprimé
3. **Sécurité** : Contient uniquement l'ID, pas les données sensibles

### Pour le professionnel de santé
1. **Scanner** : Utiliser l'appareil photo ou un scanner QR
2. **Accéder** : Le lien s'ouvre automatiquement
3. **Consulter** : Voir les informations du patient

## 🔒 Sécurité

### Données dans le QR Code
- **ID Patient** : Identifiant unique
- **Pas de données sensibles** : Aucune information médicale
- **Lien sécurisé** : Accès contrôlé via l'API

### Vérifications
- **Authentification** : Vérification de l'ID patient
- **Autorisation** : Accès limité aux professionnels
- **Audit** : Traçabilité des accès

## 🚀 Déploiement

### Production
1. **Configurer l'URL** : `https://e-carnet.app`
2. **Déployer l'API** : Backend accessible publiquement
3. **Tester** : Vérifier le fonctionnement des liens

### Développement
1. **URL locale** : `http://localhost:3000`
2. **Deep links** : `e-carnet://`
3. **Test** : Utiliser la page `/qr-test`

## 🧪 Tests

### Page de test (`qr-test.tsx`)
- **Différents types** : Web, App, Local, JSON
- **Visualisation** : QR Codes côte à côte
- **Comparaison** : Tester différents formats

### Scénarios de test
1. **Scan web** : Ouvrir dans un navigateur
2. **Scan app** : Ouvrir dans l'application
3. **Scan local** : Test en développement
4. **Scan JSON** : Données brutes

## 📊 Monitoring

### Métriques
- **Scans** : Nombre de QR Codes scannés
- **Accès** : Pages d'information consultées
- **Erreurs** : Liens cassés ou invalides

### Logs
- **Accès patient** : Qui a consulté quoi
- **Erreurs API** : Problèmes de récupération
- **Performance** : Temps de chargement

## 🔄 Évolutions futures

### Fonctionnalités
- **QR Code dynamique** : Mise à jour en temps réel
- **Permissions** : Contrôle d'accès granulaire
- **Historique** : Suivi des consultations
- **Notifications** : Alertes de sécurité

### Intégrations
- **HIS** : Systèmes d'information hospitaliers
- **PMS** : Systèmes de gestion de cabinet
- **EMR** : Dossiers médicaux électroniques
