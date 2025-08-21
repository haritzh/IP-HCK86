const { verify } = require('../utils/jwt');

module.exports = function authJwt(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const [type, token] = header.split(' ');
    if (type !== 'Bearer' || !token) throw { name: 'Unauthorized', message: 'Missing or invalid token' };
    const payload = verify(token);
    req.user = { id: payload.id, email: payload.email };
    next();
  } catch (err) {
    next(err);
  }
};
