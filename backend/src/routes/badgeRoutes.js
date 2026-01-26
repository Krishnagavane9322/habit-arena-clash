const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const badgeController = require('../controllers/badgeController');
const asyncHandler = require('../middleware/asyncHandler');

// Get all badges
router.get('/', asyncHandler(badgeController.getAllBadges));

// Get user's badges
router.get('/user', auth, asyncHandler(badgeController.getUserBadges));
router.get('/user/:userId', auth, asyncHandler(badgeController.getUserBadges));

// Create badge (admin only - add admin middleware later)
router.post('/', auth, asyncHandler(badgeController.createBadge));

module.exports = router;
