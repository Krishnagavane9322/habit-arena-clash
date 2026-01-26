const express = require('express');
const router = express.Router();
const statsController = require('../controllers/statsController');
const asyncHandler = require('../middleware/asyncHandler');
const { optionalAuth } = require('../middleware/auth');

// Get platform statistics (public route with optional auth)
router.get('/platform', optionalAuth, asyncHandler(statsController.getPlatformStats));

module.exports = router;
