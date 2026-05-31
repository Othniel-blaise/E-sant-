require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Fichiers statiques : images uploadées accessibles via /uploads/...
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/patient',   require('./routes/patient'));
app.use('/api/documents', require('./routes/documents'));
app.use('/api/hopital',   require('./routes/hopital'));

app.get('/api/test', (req, res) => {
  res.json({
    message: 'API E-santé fonctionne !',
    timestamp: new Date().toISOString(),
    database: db.getPool() ? 'Connecté' : 'Non connecté',
  });
});

// Démarrage
const PORT = process.env.PORT || 3000;

const dbConfig = {
  host:     process.env.DB_HOST     || 'localhost',
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME     || 'carnet_sante',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

async function startServer() {
  try {
    console.log('🔄 Connexion à MySQL...');
    await db.init(dbConfig);
    console.log('✅ MySQL connecté !');

    app.listen(PORT, '0.0.0.0', () => {
      console.log('');
      console.log('='.repeat(50));
      console.log('🚀 SERVEUR DÉMARRÉ');
      console.log(`📍 Local  : http://localhost:${PORT}`);
      console.log(`📱 Réseau : http://<VOTRE_IP>:${PORT}`);
      console.log(`📊 Base   : ${dbConfig.database}`);
      console.log('='.repeat(50));
    });
  } catch (error) {
    console.error('❌ ERREUR DE DÉMARRAGE:', error.message);
    console.error('→ Vérifiez que MySQL est démarré et que la base existe.');
    process.exit(1);
  }
}

startServer();

process.on('SIGINT', async () => {
  console.log('\n🛑 Arrêt du serveur...');
  await db.close();
  process.exit(0);
});

module.exports = app;
