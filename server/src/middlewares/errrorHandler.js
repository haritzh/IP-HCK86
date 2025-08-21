// Error handler sederhana (opsional kalau belum ada di app.js)
module.exports = function errorHandler(err, req, res, next) {
  console.error(err);
  const code = err.status || 500;
  res.status(code).json({ message: err.message || 'Internal Server Error' });
};
