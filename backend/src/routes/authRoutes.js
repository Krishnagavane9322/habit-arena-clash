const express = require('express');
const validate = require('../middleware/validate');
const authValidation = require('../validations/authValidation'); // Need to create this
const authController = require('../controllers/authController');
const { auth } = require('../middleware/auth');
const { loginLimiter } = require('../middleware/security');

const router = express.Router();

router.post('/register', loginLimiter, validate(authValidation.register), authController.register);
router.post('/login', loginLimiter, validate(authValidation.login), authController.login);
router.post('/google', authController.googleLogin);
router.post('/logout', authController.logout);
router.post('/refresh', authController.refreshAccessToken);
router.get('/me', auth, authController.getMe);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password/:token', authController.resetPassword);

module.exports = router;
