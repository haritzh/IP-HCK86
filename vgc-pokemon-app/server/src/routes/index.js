const express = require('express');
const router = express.Router();

router.get('/', (req, res) => res.json({ message: 'Pokémon VGC API' }));

router.use('/auth', require('./auth.routes'));
router.use('/pokedex', require('./pokedex.routes'));
router.use('/types', require('./types.routes'));
router.use('/teams', require('./teams.routes'));
router.use('/ai', require('./ai.routes'));

module.exports = router;

