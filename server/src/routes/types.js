const { Router } = require('express');
const { listTypes } = require('../controllers/typesController');

const r = Router();
r.get('/', listTypes);
module.exports = r;
