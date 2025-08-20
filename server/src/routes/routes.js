// src/routes/teams.js
const { Router } = require('express');
const { listPublic, listMine } = require('../controllers/teamsController');
const auth = require('../middlewares/auth');

const r = Router();
r.get('/public', listPublic);
r.get('/mine', auth, listMine);
module.exports = r;
