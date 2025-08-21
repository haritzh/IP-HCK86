const express = require('express');
const router = express.Router();
const authJwt = require('../middlewares/authJwt');
const ctrl = require('../controllers/teams.controller');

router.get('/all', ctrl.listAll);
router.use(authJwt);
router.get('/', ctrl.listMine);
router.post('/', ctrl.create);
router.get('/:id', ctrl.detail);
router.put('/:id', ctrl.update);
router.delete('/:id', ctrl.destroy);

module.exports = router;
