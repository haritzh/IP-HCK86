const { User } = require('../db/models');
const { sign } = require('../utils/jwt');
const passportGoogle = require('passport-google-oauth20').Strategy;

// 🧠 Inisialisasi strategy Google di sini agar tetap "tanpa services"
function initGooglePassport(passport) {
  const {
    GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET,
    GOOGLE_CALLBACK_URL
  } = process.env;

  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !GOOGLE_CALLBACK_URL) {
    console.warn('Google OAuth env not set. /auth/google disabled.');
    return;
  }

  passport.use(new passportGoogle({
    clientID: GOOGLE_CLIENT_ID,
    clientSecret: GOOGLE_CLIENT_SECRET,
    callbackURL: GOOGLE_CALLBACK_URL
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      const email = profile.emails && profile.emails[0]?.value;
      const googleId = profile.id;
      const displayName = profile.displayName || email;
      let user = await User.findOne({ where: { googleId } });
      if (!user && email) {
        user = await User.findOne({ where: { email } });
      }
      if (!user) {
        user = await User.create({ email, googleId, displayName, password: null });
      } else if (!user.googleId) {
        user.googleId = googleId; user.displayName = displayName;
        await user.save();
      }
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }));
}

async function register(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) throw { name: 'BadRequest', message: 'email & password is required' };
    const exist = await User.findOne({ where: { email } });
    if (exist) throw { name: 'BadRequest', message: 'Email already used' };
    const user = await User.create({ email, password, displayName: email.split('@')[0] });
    res.status(201).json({ id: user.id, email: user.email });
  } catch (err) { next(err); }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user || !user.checkPassword(password)) throw { name: 'Unauthorized', message: 'INVALID EMAIL/PASSWORD' };
    const token = sign({ id: user.id, email: user.email });
    res.json({ access_token: token });
  } catch (err) { next(err); }
}

async function me(req, res, next) {
  try {
    const user = await User.findByPk(req.user.id, { attributes: ['id', 'email', 'displayName'] });
    res.json(user);
  } catch (err) { next(err); }
}

async function googleCallback(req, res, next) {
  try {
    // user telah diset oleh passport
    const user = req.user;
    const token = sign({ id: user.id, email: user.email });
    const redirect = `${process.env.CLIENT_URL}/auth/callback?token=${token}`;
    res.redirect(302, redirect);
  } catch (err) { next(err); }
}

module.exports = { initGooglePassport, register, login, me, googleCallback };
