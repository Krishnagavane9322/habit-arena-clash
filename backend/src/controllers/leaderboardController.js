const catchAsync = require('../utils/catchAsync');
const User = require('../models/User');
const cacheService = require('../services/cacheService');

const getLeaderboard = catchAsync(async (req, res) => {
    const { timeframe = 'all-time' } = req.query;
    
    // Try to get from cache first
    const cached = await cacheService.getLeaderboard('global', timeframe);
    if (cached) {
        return res.json({ leaderboard: cached, cached: true });
    }
    
    let dateFilter = {};
    const now = new Date();
    
    if (timeframe === 'weekly') {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        dateFilter = { updatedAt: { $gte: weekAgo } };
    } else if (timeframe === 'monthly') {
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        dateFilter = { updatedAt: { $gte: monthAgo } };
    }
    
    // Get users sorted by XP with optional date filter
    // ⚡ Bolt: Optimized query to use aggregation instead of fetching dsaSolved array
    // This reduces memory usage and network transfer by calculating array size in DB
    const users = await User.aggregate([
        { $match: dateFilter },
        { $sort: { xp: -1 } },
        { $limit: 100 },
        { $project: {
            username: 1,
            avatar: 1,
            xp: 1,
            level: 1,
            wins: 1,
            losses: 1,
            streak: 1,
            statistics: 1,
            problemsSolved: { $size: { $ifNull: ["$dsaSolved", []] } }
        }}
    ]);
    
    // Format for leaderboard
    const leaderboard = users.map((user, index) => ({
        rank: index + 1,
        previousRank: index + 1, // TODO: Track rank changes
        userId: user._id.toString(),
        username: user.username,
        avatar: user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`,
        level: user.level || 1,
        totalXp: user.xp || 0,
        problemsSolved: user.problemsSolved || 0,
        battlesWon: user.wins || user.statistics?.battlesWon || 0,
        winStreak: user.streak?.longest || user.statistics?.bestStreak || 0,
        badges: [],
    }));
    
    // Cache the result
    await cacheService.setLeaderboard('global', timeframe, leaderboard);
    
    res.json({ leaderboard, cached: false });
});

const getGlobalLeaderboard = catchAsync(async (req, res) => {
    const users = await User.find({}).sort({ xp: -1 }).limit(20).select('username xp level');
    res.json(users);
});

const getDSALeaderboard = catchAsync(async (req, res) => {
    // Sort by Number of DSA solved
    const users = await User.aggregate([
        { $project: { username: 1, xp: 1, dsaCount: { $size: "$dsaSolved" } } },
        { $sort: { dsaCount: -1 } },
        { $limit: 20 }
    ]);
    res.json(users);
});

const getHabitLeaderboard = catchAsync(async (req, res) => {
     // Sort by Longest Streak
     const users = await User.find({}).sort({ "streak.longest": -1 }).limit(20).select('username streak');
     res.json(users);
});

module.exports = {
    getLeaderboard,
    getGlobalLeaderboard,
    getDSALeaderboard,
    getHabitLeaderboard
};
