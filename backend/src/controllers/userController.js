const httpStatus = require('http-status');
const catchAsync = require('../utils/catchAsync');
const { ApiError } = require('../middleware/error');
const User = require('../models/User');

const getUser = catchAsync(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  res.json(user);
});

const updateUser = catchAsync(async (req, res) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  
  
  // Whitelist fields that can be updated
  const updates = Object.keys(req.body);
  const allowedUpdates = ['name', 'username', 'avatar'];
  const isValidOperation = updates.every((update) => allowedUpdates.includes(update));

  if (!isValidOperation) {
    throw new ApiError(400, 'Invalid updates!');
  }

  // Check if username is being changed and if it's already taken
  if (req.body.username && req.body.username !== user.username) {
    const existingUser = await User.findOne({ username: req.body.username });
    if (existingUser) {
      throw new ApiError(400, 'Username already taken');
    }
  }

  updates.forEach((update) => user[update] = req.body[update]);
  await user.save();

  res.json({
    success: true,
    user: {
      id: user._id,
      name: user.name,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      xp: user.xp,
      level: user.level
    }
  });
});

const getProfile = catchAsync(async (req, res) => {
  try {
    console.log('getProfile called for user ID:', req.params.id);
    
    const user = await User.findById(req.params.id);
    console.log('User found:', !!user);
    
    if (!user) {
      throw new ApiError(404, 'User not found');
    }
    
    // Populate badges separately to avoid errors
    try {
        await user.populate('badges');
        console.log('Badges populated');
    } catch (populateError) {
        console.error('Badge population failed:', populateError);
        // Continue without populated badges (will use IDs or empty list)
    }
    
    // Initialize statistics if they don't exist (for existing users)
    if (!user.statistics) {
      console.log('Initializing statistics for user');
      user.statistics = {
        battlesJoined: 0,
        battlesWon: 0,
        battlesLost: 0,
        bestStreak: 0
      };
      await user.save();
    }
    
    console.log('Sending profile response');
    res.json({
      success: true,
      profile: {
        name: user.name,
        username: user.username,
        avatar: user.avatar,
        xp: user.xp,
        level: user.level,
        statistics: user.statistics,
        achievements: user.badges || [],
        joinDate: user.createdAt
      }
    });
  } catch (error) {
    console.error('getProfile error:', error);
    throw error;
  }
});

const getBadges = catchAsync(async (req, res) => {
    const user = await User.findById(req.params.id).populate('badges');
    if (!user) {
        throw new ApiError(404, 'User not found');
    }
    res.json(user.badges);
});

const getProgression = catchAsync(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) {
        throw new ApiError(404, 'User not found');
    }
    res.json({
        xp: user.xp,
        hp: user.hp,
        level: user.level,
        badges: user.badges, // or count
        streak: user.streak,
        dsaSolved: user.dsaSolved.length
    });
});

module.exports = {
  getUser,
  updateUser,
  getProfile,
  getBadges,
  getProgression
};
