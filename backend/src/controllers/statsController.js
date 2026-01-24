const User = require('../models/User');
const Battle = require('../models/Battle');
const CheckIn = require('../models/CheckIn');
const { ApiError } = require('../middleware/error');

// Get platform statistics
exports.getPlatformStats = async (req, res) => {
    try {
        // Get total users
        const totalUsers = await User.countDocuments();
        
        // Get total battles
        const totalBattles = await Battle.countDocuments();
        
        // Get total check-ins
        const totalCheckIns = await CheckIn.countDocuments();
        
        // Get longest streak from all users
        const userWithLongestStreak = await User.findOne()
            .sort({ 'streak.longest': -1 })
            .select('streak.longest');
        
        const longestStreak = userWithLongestStreak?.streak?.longest || 0;
        
        res.json({
            totalUsers,
            totalBattles,
            totalCheckIns,
            longestStreak
        });
    } catch (error) {
        console.error('Error fetching platform stats:', error);
        throw new ApiError(500, 'Failed to fetch platform statistics');
    }
};
