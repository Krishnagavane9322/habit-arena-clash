const express = require('express');
const { auth } = require('../middleware/auth');
const validate = require('../middleware/validate');
const codingValidation = require('../validations/codingValidation');
const codingController = require('../controllers/codingController');
const { submissionLimiter } = require('../middleware/security');

const router = express.Router();

router.get('/languages', auth, codingController.getLanguages);
router.get('/problems', auth, validate(codingValidation.getProblems), codingController.getProblems);
router.get('/problems/:id', auth, codingController.getProblem);
router.post('/problems/:id/run', auth, submissionLimiter, validate(codingValidation.runCode), codingController.runCode);
router.post('/problems/:id/submit', auth, submissionLimiter, validate(codingValidation.submitCode), codingController.submitSolution);
router.get('/problems/:problemId/submissions', auth, codingController.getSubmissionHistory);
router.get('/submissions/:id', auth, codingController.getSubmission);

module.exports = router;
