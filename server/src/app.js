const express = require('express');
const cors = require('cors');

const pokemonRoutes = require('./routes/pokemon');
const typeRoutes = require('./routes/types');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/pokemon', pokemonRoutes);
app.use('/api/types', typeRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  const code = err.status || 500;
  res.status(code).json({ message: err.message || 'Internal Server Error' });
});

module.exports = app;
