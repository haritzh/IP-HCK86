// src/app.js
require('dotenv').config();

const express = require('express');
const cors = require('cors');

// Routes
const pokemonRoutes = require('./routes/pokemons');
const typeRoutes = require('./routes/types');
const teamRoutes = require('./routes/teams');
const userRoutes = require('./routes/users');

// Error handler (fallback jika file tidak ada)
let errorHandler;
try {
  errorHandler = require('./middlewares/errorHandler');
} catch (e) {
  errorHandler = (err, req, res, next) => {
    console.error(err);
    const code = err.status || 500;
    res.status(code).json({ message: err.message || 'Internal Server Error' });
  };
}

// (Opsional) tes koneksi DB saat boot
let db;
try {
  db = require('./models');
} catch (e) {
  console.warn('Models not loaded yet. Skipping DB auth test.');
}

const app = express();
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// API routes
app.use('/api/pokemon', pokemonRoutes);
app.use('/api/types', typeRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/users', userRoutes);

// 404 handler
app.use((req, res, next) => {
  if (res.headersSent) return next();
  res.status(404).json({ message: 'Not Found' });
});

// Error handler (last)
app.use(errorHandler);

// ====== START SERVER (gabungan server.js) ======
const PORT = process.env.PORT || 3000;

(async () => {
  try {
    if (db?.sequelize) {
      await db.sequelize.authenticate();
      console.log('✅ DB connection OK');
    } else {
      console.log('⚠️  Skipping DB auth test (models not loaded).');
    }
  } catch (err) {
    console.error('❌ DB connection failed:', err.message);
  }

  app.listen(PORT, () => {
    console.log(`🚀 API listening on http://localhost:${PORT}`);
  });
})();

// (opsional) export untuk testing
module.exports = app;
