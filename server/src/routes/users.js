// src/routes/users.js
const { Router } = require('express');
const { searchUsers } = require('../controllers/usersController');

const r = Router();
r.get('/search', searchUsers);
module.exports = r;
