// Script pour nettoyer le cache Metro et résoudre les erreurs
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🧹 Nettoyage du cache Metro...');

try {
  // Nettoyer le cache Metro
  execSync('npx expo start --clear', { stdio: 'inherit' });
} catch (error) {
  console.log('⚠️ Erreur lors du nettoyage, essayons d\'autres méthodes...');
  
  try {
    // Méthode alternative
    execSync('npx react-native start --reset-cache', { stdio: 'inherit' });
  } catch (error2) {
    console.log('❌ Impossible de nettoyer automatiquement le cache');
    console.log('📝 Actions manuelles recommandées:');
    console.log('1. Arrêtez le serveur Metro (Ctrl+C)');
    console.log('2. Supprimez le dossier node_modules');
    console.log('3. Supprimez le dossier .expo');
    console.log('4. Exécutez: npm install');
    console.log('5. Exécutez: npx expo start --clear');
  }
}
