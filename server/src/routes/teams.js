const { Router } = require('express');
const auth = require('../middlewares/auth');
const ensureTeamOwner = require('../middlewares/ensureTeamOwner');
const ctrl = require('../controllers/teamsController');

const r = Router();

// publik
r.get('/public', ctrl.listPublic);
r.get('/:id', auth, ctrl.getById); // butuh auth agar bisa cek owner; kalau mau benar2 publik, bisa buat varian tanpa auth

// milik user
r.get('/mine/list', auth, ctrl.listMine);

// CRUD team
r.post('/', auth, ctrl.create);
r.put('/:id', auth, ensureTeamOwner, ctrl.update);
r.delete('/:id', auth, ensureTeamOwner, ctrl.destroy);

// set member slot 1..4
r.put('/:id/members/:slot', auth, ensureTeamOwner, ctrl.setMember);

module.exports = r;
