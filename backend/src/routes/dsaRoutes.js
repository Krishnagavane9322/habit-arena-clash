const express = require('express');
const auth = require('../middleware/auth');
const dsaController = require('../controllers/dsaController');

const router = express.Router();

router.get('/problems', auth, dsaController.getProblems);
router.get('/problems/:id', auth, dsaController.getProblem);
router.get('/daily-challenge', auth, dsaController.getDailyChallenge);
router.post('/problems/:id/submit', auth, dsaController.submitSolution);
router.get('/leaderboard', dsaController.getLeaderboard);

module.exports = router;
