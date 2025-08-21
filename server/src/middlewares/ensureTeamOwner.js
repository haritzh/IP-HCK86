// Pastikan user adalah pemilik tim
const { Team } = require('../models');

module.exports = async function ensureTeamOwner(req, res, next) {
  try {
    const teamId = req.params.id;
    const team = await Team.findByPk(teamId);
    if (!team) return res.status(404).json({ message: 'Team not found' });

    if (String(team.UserId) !== String(req.user.id)) {
      return res.status(403).json({ message: 'Forbidden: not your team' });
    }
    req.team = team; // inject buat dipakai controller
    next();
  } catch (err) {
    next(err);
  }
};
