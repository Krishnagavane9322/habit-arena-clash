const express = require('express');
const { auth } = require('../middleware/auth');
const leaderboardController = require('../controllers/leaderboardController');

const router = express.Router();

// Root leaderboard with timeframe support
router.get('/', leaderboardController.getLeaderboard);
router.get('/global', auth, leaderboardController.getGlobalLeaderboard);
router.get('/dsa', auth, leaderboardController.getDSALeaderboard);
router.get('/habits', auth, leaderboardController.getHabitLeaderboard);

module.exports = router;
