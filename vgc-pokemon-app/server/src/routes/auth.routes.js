const express = require('express');
const router = express.Router();
const passport = require('passport');
const { register, login, me, googleCallback } = require('../controllers/auth.controller');
const authJwt = require('../middlewares/authJwt');

// ❗ Tanpa services, logika di controller
router.post('/register', register);
router.post('/login', login);
router.get('/me', authJwt, me);

// Google OAuth
router.get('/google', (req, res, next) => {
  if (!process.env.GOOGLE_CLIENT_ID) return res.status(503).json({ message: 'Google OAuth not configured' });
  passport.authenticate('google', { scope: ['profile','email'] })(req, res, next);
});
router.get('/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: '/' }),
  googleCallback
);

module.exports = router;
