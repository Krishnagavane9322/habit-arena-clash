const express = require('express');
const { auth } = require('../middleware/auth');
const powerupController = require('../controllers/powerupController');

const router = express.Router();

// Public route to get all available power-ups
router.get('/', powerupController.getPowerups);

// Protected routes
router.get('/my', auth, powerupController.getMyPowerups);
router.post('/:id/purchase', auth, powerupController.purchasePowerup);
router.post('/use', auth, powerupController.usePowerup);

module.exports = router;
