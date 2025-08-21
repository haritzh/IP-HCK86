// ❗ Pusat error: semua respons { message }
module.exports = function(err, req, res, next) {
  // 🧠 Mapping error umum
  let code = 500;
  let message = 'Internal Server Error';

  if (err.name === 'BadRequest') { code = 400; message = err.message || 'Bad Request'; }
  else if (err.name === 'Unauthorized' || err.name === 'JsonWebTokenError') { code = 401; message = err.message || 'Unauthorized'; }
  else if (err.name === 'Forbidden') { code = 403; message = 'Forbidden'; }
  else if (err.name === 'NotFound') { code = 404; message = err.message || 'Not Found'; }
  else if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    code = 400; message = err.errors?.[0]?.message || 'Validation Error';
  }

  res.status(code).json({ message });
};
