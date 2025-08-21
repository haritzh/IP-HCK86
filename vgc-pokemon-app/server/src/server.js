require('dotenv').config();
const app = require('./app');
const { sequelize } = require('./db/models');

const PORT = process.env.PORT || 3000;

async function start() {
  // Koneksi DB
  try {
    await sequelize.authenticate();
    console.log('DB connected');
  } catch (err) {
    console.error('DB connection error:', err);
  }
  app.listen(PORT, () => console.log('Server listening on port', PORT));
}
start();
