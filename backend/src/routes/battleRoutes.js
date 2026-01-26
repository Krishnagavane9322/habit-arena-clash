const express = require('express');
const { auth, optionalAuth } = require('../middleware/auth');
const validate = require('../middleware/validate');
const battleController = require('../controllers/battleController');
const battleResultsController = require('../controllers/battleResultsController');
const battleValidation = require('../validations/battleValidation'); // Need to create

const router = express.Router();

// Specific routes MUST come before :id wildcard routes
router.post('/', auth, validate(battleValidation.createBattle), battleController.createBattle);
router.get('/', optionalAuth, battleController.getBattles);

// :id routes come after specific routes
router.get('/:id', auth, battleController.getBattle);
router.get('/:id/results', battleResultsController.getBattleResults);
router.delete('/:id/delete', auth, battleController.deleteBattle); // Use /delete to avoid conflict
router.get('/:id/participants', auth, battleController.getParticipants);
router.post('/:id/join', auth, battleController.joinBattle);
router.post('/:id/leave', auth, validate(battleValidation.leaveBattle), battleController.leaveBattle);
router.post('/:id/checkin', auth, validate(battleValidation.checkIn), battleController.checkIn);
router.get('/:id/leaderboard', auth, battleController.getLeaderboard);
router.post('/:id/end', auth, battleController.endBattle);

// Battle problem management
router.get('/:id/problems', auth, battleController.getBattleProblems);
router.post('/:id/problems', auth, battleController.addProblemToBattle);
router.delete('/:id/problems/:problemId', auth, battleController.removeProblemFromBattle);

module.exports = router;
