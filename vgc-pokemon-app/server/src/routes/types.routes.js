const express = require('express');
const router = express.Router();
const { typeChart } = require('../controllers/types.controller');

router.get('/', typeChart);

module.exports = router;
