const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { sanitizeInput } = require('../middleware/sanitization');
const profileController = require('../controllers/profileController');
const validate = require('../middleware/validate');
const Joi = require('joi');

// Validation schemas
const updateProfileSchema = {
  body: Joi.object({
    name: Joi.string().min(2).max(50),
    username: Joi.string().alphanum().min(3).max(30),
    bio: Joi.string().max(500).allow('')
  }).min(1)
};

// Get user profile by ID
router.get('/profile/:id', profileController.getProfile);

// Update own profile
router.put(
  '/update',
  auth,
  sanitizeInput(),
  validate(updateProfileSchema),
  profileController.updateProfile
);

// Upload avatar
router.post(
  '/avatar',
  auth,
  profileController.uploadAvatar,
  profileController.uploadAvatarHandler
);

// Get progression
router.get('/progression', auth, profileController.getProgression);

module.exports = router;
