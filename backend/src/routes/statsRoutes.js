const express = require('express');
const router = express.Router();
const statsController = require('../controllers/statsController');
const asyncHandler = require('../middleware/asyncHandler');

// Get platform statistics (public route)
router.get('/platform', asyncHandler(statsController.getPlatformStats));

module.exports = router;
