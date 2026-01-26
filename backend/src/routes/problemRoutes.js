const express = require('express');
const router = express.Router();
const problemController = require('../controllers/problemController');
const { auth } = require('../middleware/auth');

// Get all DSA problems (with user's solved status if authenticated)
router.get('/problems', auth, problemController.getProblems);

// Submit solution for a problem
router.post('/problems/:id/submit', auth, problemController.submitSolution);

// Get leaderboard
router.get('/leaderboard', problemController.getLeaderboard);

module.exports = router;
