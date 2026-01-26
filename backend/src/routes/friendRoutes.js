const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const friendController = require('../controllers/friendController');

// All routes require authentication
router.use(auth);

router.post('/request', friendController.sendFriendRequest);
router.put('/:requestId/accept', friendController.acceptFriendRequest);
router.get('/', friendController.getFriends);
router.get('/pending', friendController.getPendingRequests);

module.exports = router;
