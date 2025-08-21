const express = require('express');
const router = express.Router();
const { suggest } = require('../controllers/ai.controller');

router.post('/suggest', suggest);

module.exports = router;
