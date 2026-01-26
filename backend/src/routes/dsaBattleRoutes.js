const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const validate = require('../middleware/validate');
const Joi = require('joi');
const dsaBattleController = require('../controllers/dsaBattleController');

// Validation schemas
const createBattleSchema = {
  body: Joi.object({
    name: Joi.string().required().min(3).max(100),
    mode: Joi.string().valid('1v1', 'group', 'tournament').required(),
    problemId: Joi.string().required(),
    startTime: Joi.date().required(),
    endTime: Joi.date().required(),
    maxParticipants: Joi.number().min(2).max(100)
  })
};

const submitSolutionSchema = {
  body: Joi.object({
    code: Joi.string().required().min(10).max(50000),
    language: Joi.string().valid('javascript', 'python', 'cpp', 'java').required()
  })
};

// Routes
router.post('/create', auth, validate(createBattleSchema), dsaBattleController.createDSABattle);
router.get('/', auth, dsaBattleController.getDSABattles);
router.get('/:id', auth, dsaBattleController.getDSABattle);
router.post('/:id/join', auth, dsaBattleController.joinDSABattle);
router.post('/:id/submit', auth, validate(submitSolutionSchema), dsaBattleController.submitSolutionInBattle);
router.get('/submission/:jobId/status', auth, dsaBattleController.checkSubmissionStatus);
router.post('/:id/end', auth, dsaBattleController.endDSABattle);
router.get('/:id/leaderboard', auth, dsaBattleController.getBattleLeaderboard);

module.exports = router;
