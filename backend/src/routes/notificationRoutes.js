const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const notificationController = require('../controllers/notificationController');
const asyncHandler = require('../middleware/asyncHandler');

// All routes require authentication
router.use(auth);

// Get all notifications
router.get('/', asyncHandler(notificationController.getNotifications));

// Get unread count
router.get('/unread-count', asyncHandler(notificationController.getUnreadCount));

// Mark all as read
router.put('/mark-all-read', asyncHandler(notificationController.markAllAsRead));

// Mark single notification as read
router.put('/:id/read', asyncHandler(notificationController.markAsRead));

// Delete notification
router.delete('/:id', asyncHandler(notificationController.deleteNotification));

module.exports = router;
