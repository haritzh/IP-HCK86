const { Router } = require('express');
const { searchUsers, listUserPublicTeams } = require('../controllers/usersController');

const r = Router();

r.get('/search', searchUsers);
r.get('/:id/teams-public', listUserPublicTeams); // opsional; berguna buat lihat karya user

module.exports = r;
