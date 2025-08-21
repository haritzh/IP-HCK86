const jwt = require('jsonwebtoken');
const secret = process.env.JWT_SECRET || 'secret';
module.exports.sign = (payload) => jwt.sign(payload, secret, { expiresIn: '7d' });
module.exports.verify = (token) => jwt.verify(token, secret);
