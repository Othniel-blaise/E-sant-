const fs = require('fs');
const path = require('path');

const input = process.argv[2];

if (!input) {
  console.error('');
  console.error('Usage:');
  console.error('  node set-ip.js <IP>          → port 3000 par défaut');
  console.error('  node set-ip.js <IP>:<PORT>   → port personnalisé');
  console.error('');
  console.error('Exemples:');
  console.error('  node set-ip.js 192.168.1.11');
  console.error('  node set-ip.js 192.168.1.11:3000');
  process.exit(1);
}

// Normalise l'URL
let url = input;
if (!url.startsWith('http')) {
  url = 'http://' + url + (url.includes(':') ? '' : ':3000');
}

// Les 2 seuls fichiers à mettre à jour
const CONFIG_FILES = [
  { path: 'E-sante/config.js',    lang: 'js' },
  { path: 'E-hospital/config.ts', lang: 'ts' },
];

const makeContent = (url) =>
  '// ⚠️  SEUL fichier à modifier pour changer l\'adresse du serveur.\n' +
  '// Commande rapide depuis la racine du projet :\n' +
  '//   node set-ip.js ' + url.replace('http://', '').replace(':3000', '') + '\n' +
  'export const SERVER_URL = \'' + url + '\';\n';

// Fichiers de test (remplacement simple de la valeur)
const TEST_FILES = [
  'E-sante/test-carnet-crud.js',
  'E-sante/test-cni-upload.js',
  'E-sante/test-update-debug.js',
];

console.log('');
for (const file of CONFIG_FILES) {
  const fullPath = path.join(__dirname, file.path);
  fs.writeFileSync(fullPath, makeContent(url), 'utf8');
  console.log('  ✅  ' + file.path);
}

for (const file of TEST_FILES) {
  const fullPath = path.join(__dirname, file);
  if (!fs.existsSync(fullPath)) continue;
  const src = fs.readFileSync(fullPath, 'utf8');
  const updated = src.replace(
    /(const\s+API_URL\s*=\s*['"\s]*)([^'"]+)(['"])/,
    '$1' + url + '/api$3'
  );
  if (updated !== src) {
    fs.writeFileSync(fullPath, updated, 'utf8');
    console.log('  ✅  ' + file);
  }
}

console.log('');
console.log('📱  URL active : ' + url);
console.log('');
console.log('→ Redémarrez Expo (r dans le terminal) pour appliquer.');
console.log('');
