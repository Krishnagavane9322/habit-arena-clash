const catchAsync = require('../utils/catchAsync');
const Friend = require('../models/Friend');
const User = require('../models/User');
const { ApiError } = require('../middleware/error');

// Send friend request
const sendFriendRequest = catchAsync(async (req, res) => {
    const { recipientId } = req.body;
    const requesterId = req.user.id;
    
    if (requesterId === recipientId) {
        throw new ApiError(400, 'You cannot send a friend request to yourself');
    }
    
    // Check if users exist
    const recipient = await User.findById(recipientId);
    if (!recipient) {
        throw new ApiError(404, 'User not found');
    }
    
    // Check if request already exists (in either direction)
    const existingRequest = await Friend.findOne({
        $or: [
            { requester: requesterId, recipient: recipientId },
            { requester: recipientId, recipient: requesterId }
        ]
    });
    
    if (existingRequest) {
        if (existingRequest.status === 'accepted') {
            throw new ApiError(400, 'You are already friends');
        }
        if (existingRequest.status === 'pending') {
            throw new ApiError(400, 'Friend request already pending');
        }
    }
    
    const friendRequest = await Friend.create({
        requester: requesterId,
        recipient: recipientId
    });
    
    res.status(201).json({
        message: 'Friend request sent',
        request: friendRequest
    });
});

// Accept friend request
const acceptFriendRequest = catchAsync(async (req, res) => {
    const { requestId } = req.params;
    const userId = req.user.id;
    
    const request = await Friend.findById(requestId);
    if (!request) {
        throw new ApiError(404, 'Friend request not found');
    }
    
    // Verify recipient is the current user
    if (request.recipient.toString() !== userId) {
        throw new ApiError(403, 'Not authorized to accept this request');
    }
    
    if (request.status === 'accepted') {
        throw new ApiError(400, 'Request already accepted');
    }
    
    request.status = 'accepted';
    await request.save();
    
    res.json({
        message: 'Friend request accepted',
        request
    });
});

// Get my friends
const getFriends = catchAsync(async (req, res) => {
    const userId = req.user.id;
    
    const friendships = await Friend.find({
        $or: [
            { requester: userId, status: 'accepted' },
            { recipient: userId, status: 'accepted' }
        ]
    })
    .populate('requester', 'username avatar xp')
    .populate('recipient', 'username avatar xp');
    
    // Format response to just return the "other" user
    const friends = friendships.map(friendship => {
        if (friendship.requester._id.toString() === userId) {
            return friendship.recipient;
        }
        return friendship.requester;
    });
    
    res.json(friends);
});

// Get pending requests (received)
const getPendingRequests = catchAsync(async (req, res) => {
    const userId = req.user.id;
    
    const requests = await Friend.find({
        recipient: userId,
        status: 'pending'
    }).populate('requester', 'username avatar xp');
    
    res.json(requests);
});

module.exports = {
    sendFriendRequest,
    acceptFriendRequest,
    getFriends,
    getPendingRequests
};
