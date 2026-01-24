const express = require('express');
const router = express.Router();
const codingController = require('../controllers/codingController');
const auth = require('../middleware/auth');

// Get problems by language
router.get('/problems', auth, codingController.getProblems);

// Get single problem
router.get('/problems/:id', auth, codingController.getProblem);

// Submit solution
router.post('/problems/:id/submit', auth, codingController.submitSolution);

module.exports = router;
