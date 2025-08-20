const { Router } = require('express');
const { listTypes } = require('../controllers/typeController');

const r = Router();
r.get('/', listTypes);
module.exports = r;
