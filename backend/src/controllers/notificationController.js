const Notification = require('../models/Notification');
const { ApiError } = require('../middleware/error');

// Get all notifications for the logged-in user
exports.getNotifications = async (req, res) => {
    const { unreadOnly } = req.query;
    
    const filter = { user: req.user.id };
    if (unreadOnly === 'true') {
        filter.read = false;
    }
    
    const notifications = await Notification.find(filter)
        .sort({ createdAt: -1 })
        .limit(50);
    
    res.json(notifications);
};

// Mark notification as read
exports.markAsRead = async (req, res) => {
    const notification = await Notification.findOneAndUpdate(
        { _id: req.params.id, user: req.user.id },
        { read: true },
        { new: true }
    );
    
    if (!notification) {
        throw new ApiError(404, 'Notification not found');
    }
    
    res.json(notification);
};

// Mark all notifications as read
exports.markAllAsRead = async (req, res) => {
    await Notification.updateMany(
        { user: req.user.id, read: false },
        { read: true }
    );
    
    res.json({ message: 'All notifications marked as read' });
};

// Delete a notification
exports.deleteNotification = async (req, res) => {
    const notification = await Notification.findOneAndDelete({
        _id: req.params.id,
        user: req.user.id
    });
    
    if (!notification) {
        throw new ApiError(404, 'Notification not found');
    }
    
    res.json({ message: 'Notification deleted' });
};

// Get unread count
exports.getUnreadCount = async (req, res) => {
    const count = await Notification.countDocuments({
        user: req.user.id,
        read: false
    });
    
    res.json({ count });
};

// Helper function to create a notification (used by other controllers)
exports.createNotification = async (userId, type, title, message, link = null, metadata = {}) => {
    return await Notification.create({
        user: userId,
        type,
        title,
        message,
        link,
        metadata
    });
};
