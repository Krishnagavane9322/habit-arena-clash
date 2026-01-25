const catchAsync = require('../utils/catchAsync');
const { ApiError } = require('../middleware/error');
const User = require('../models/User');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;

// Configure multer for avatar uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads/avatars');
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `avatar-${req.user.id}-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only image files are allowed (jpeg, jpg, png, gif, webp)'));
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter: fileFilter
});

// Get user profile by ID
const getProfile = catchAsync(async (req, res) => {
  const { id } = req.params;
  
  const user = await User.findById(id)
    .select('-password -resetPasswordToken -resetPasswordExpire')
    .populate('badges')
    .lean();
  
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  
  // Calculate additional stats
  const stats = {
    totalXP: user.xp || 0,
    level: user.level || 1,
    wins: user.wins || 0,
    losses: user.losses || 0,
    winRate: user.wins + user.losses > 0 
      ? Math.round((user.wins / (user.wins + user.losses)) * 100) 
      : 0,
    currentStreak: user.streak?.current || 0,
    longestStreak: user.streak?.longest || 0,
    problemsSolved: user.dsaSolved?.length || 0,
    battlesJoined: user.statistics?.battlesJoined || 0,
    battlesWon: user.statistics?.battlesWon || 0,
    battlesLost: user.statistics?.battlesLost || 0
  };
  
  res.json({
    success: true,
    user: {
      ...user,
      stats
    }
  });
});

// Update user profile
const updateProfile = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const { name, username, bio } = req.body;
  
  const user = await User.findById(userId);
  
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  
  // Check if username is being changed and if it's already taken
  if (username && username !== user.username) {
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      throw new ApiError(400, 'Username already taken');
    }
    user.username = username;
  }
  
  // Update fields
  if (name) user.name = name;
  if (bio !== undefined) user.bio = bio;
  
  await user.save();
  
  res.json({
    success: true,
    message: 'Profile updated successfully',
    user: {
      id: user._id,
      name: user.name,
      username: user.username,
      email: user.email,
      bio: user.bio,
      avatar: user.avatar,
      xp: user.xp,
      level: user.level
    }
  });
});

// Upload avatar
const uploadAvatar = catchAsync(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'No file uploaded');
  }
  
  const userId = req.user.id;
  const user = await User.findById(userId);
  
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  
  // Delete old avatar if it exists and is not a default
  if (user.avatar && user.avatar.startsWith('/uploads/')) {
    const oldAvatarPath = path.join(__dirname, '../..', user.avatar);
    try {
      await fs.unlink(oldAvatarPath);
    } catch (error) {
      // Ignore error if file doesn't exist
    }
  }
  
  // Update user avatar
  user.avatar = `/uploads/avatars/${req.file.filename}`;
  await user.save();
  
  res.json({
    success: true,
    message: 'Avatar uploaded successfully',
    avatar: user.avatar
  });
});

// Get user progression (XP history, level milestones)
const getProgression = catchAsync(async (req, res) => {
  const userId = req.user.id;
  
  const user = await User.findById(userId)
    .select('xp level streak dsaSolved statistics badges')
    .populate('badges');
  
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  
  // Calculate level progression
  const currentLevelXP = (user.level - 1) * 1000;
  const nextLevelXP = user.level * 1000;
  const progressToNextLevel = user.xp - currentLevelXP;
  const xpNeededForNextLevel = nextLevelXP - user.xp;
  const progressPercentage = Math.round((progressToNextLevel / 1000) * 100);
  
  // Recent achievements (last 5 badges)
  const recentBadges = user.badges
    .sort((a, b) => b.earnedAt - a.earnedAt)
    .slice(0, 5);
  
  res.json({
    success: true,
    progression: {
      currentLevel: user.level,
      currentXP: user.xp,
      xpForCurrentLevel: currentLevelXP,
      xpForNextLevel: nextLevelXP,
      progressToNextLevel,
      xpNeededForNextLevel,
      progressPercentage,
      totalBadges: user.badges.length,
      recentBadges,
      streak: {
        current: user.streak?.current || 0,
        longest: user.streak?.longest || 0
      },
      problemsSolved: user.dsaSolved?.length || 0,
      statistics: user.statistics
    }
  });
});

module.exports = {
  getProfile,
  updateProfile,
  uploadAvatar: upload.single('avatar'),
  uploadAvatarHandler: uploadAvatar,
  getProgression
};
