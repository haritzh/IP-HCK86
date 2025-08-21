const express = require('express');
const router = express.Router();
const { listOrSearch } = require('../controllers/pokedex.controller');

router.get('/', listOrSearch);

module.exports = router;
