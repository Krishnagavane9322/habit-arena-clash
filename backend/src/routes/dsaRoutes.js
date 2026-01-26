const express = require('express');
const { auth } = require('../middleware/auth');
const validate = require('../middleware/validate');
const dsaValidation = require('../validations/dsaValidation');
const dsaController = require('../controllers/dsaController');
const { submissionLimiter } = require('../middleware/security');

const router = express.Router();

router.get('/problems', auth, validate(dsaValidation.getProblems), dsaController.getProblems);
router.get('/problems/:id', auth, dsaController.getProblem);
router.post('/problems/:id/run', auth, submissionLimiter, validate(dsaValidation.runCode), dsaController.runCode);
router.post('/problems/:id/submit', auth, submissionLimiter, validate(dsaValidation.submitCode), dsaController.submitSolution);
router.get('/problems/:problemId/submissions', auth, dsaController.getSubmissionHistory);
router.get('/submissions/:id', auth, dsaController.getSubmission);
router.get('/daily', auth, dsaController.getDailyChallenge);
router.get('/leaderboard', auth, dsaController.getLeaderboard);

module.exports = router;
