const express = require('express');
const { auth } = require('../middleware/auth');
const validate = require('../middleware/validate');
const userController = require('../controllers/userController');
const userValidation = require('../validations/userValidation'); // Need to create

const router = express.Router();


// More specific routes must come before generic :id routes
router.get('/profile/:id', auth, userController.getProfile);
router.put('/update', auth, validate(userValidation.updateUser), userController.updateUser);
router.get('/:id/badges', auth, userController.getBadges);
router.get('/:id/progression', auth, userController.getProgression);
router.get('/:id', auth, userController.getUser);

module.exports = router;
