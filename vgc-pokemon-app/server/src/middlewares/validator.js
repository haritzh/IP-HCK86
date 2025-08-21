// 🧠 Validator simple untuk body wajib
module.exports.requireBody = function(fields) {
  return (req, res, next) => {
    for (const f of fields) {
      if (req.body[f] === undefined || req.body[f] === null || req.body[f] === '') {
        return next({ name: 'BadRequest', message: `${f} is required` });
      }
    }
    next();
  };
};
