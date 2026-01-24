const Battle = require('../models/Battle');
const Participant = require('../models/Participant');
const { ApiError } = require('../middleware/error');

// Get battle results
exports.getBattleResults = async (req, res) => {
    const { id } = req.params;
    
    const battle = await Battle.findById(id);
    
    if (!battle) {
        throw new ApiError(404, 'Battle not found');
    }
    
    // Only show results for completed battles
    if (battle.status !== 'completed') {
        throw new ApiError(400, 'Battle is not yet completed');
    }
    
    // Get all participants with user details
    const participants = await Participant.find({ battle: id, isActive: true })
        .populate('user', 'username avatar email')
        .sort({ xp: -1 })
        .lean();
    
    // Calculate awards
    const winner = participants[0];
    const mvp = participants.reduce((prev, curr) => 
        curr.xp > prev.xp ? curr : prev
    , participants[0]);
    const longestStreakPlayer = participants.reduce((prev, curr) => 
        (curr.streak?.longest || 0) > (prev.streak?.longest || 0) ? curr : prev
    , participants[0]);
    
    // Format leaderboard
    const leaderboard = participants.map((participant, index) => ({
        rank: index + 1,
        id: participant._id,
        userId: participant.user._id,
        username: participant.user.username,
        avatar: participant.user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${participant.user.username}`,
        xp: participant.xp,
        currentStreak: participant.streak?.current || 0,
        longestStreak: participant.streak?.longest || 0,
        status: participant.status || 'active'
    }));
    
    res.json({
        battle: {
            id: battle._id,
            name: battle.name,
            description: battle.description,
            status: battle.status,
            startDate: battle.startDate,
            endDate: battle.endDate
        },
        awards: {
            winner: winner ? {
                userId: winner.user._id,
                username: winner.user.username,
                avatar: winner.user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${winner.user.username}`,
                xp: winner.xp
            } : null,
            mvp: mvp ? {
                userId: mvp.user._id,
                username: mvp.user.username,
                avatar: mvp.user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${mvp.user.username}`,
                xp: mvp.xp
            } : null,
            longestStreak: longestStreakPlayer ? {
                userId: longestStreakPlayer.user._id,
                username: longestStreakPlayer.user.username,
                avatar: longestStreakPlayer.user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${longestStreakPlayer.user.username}`,
                streak: longestStreakPlayer.streak?.longest || 0
            } : null
        },
        leaderboard
    });
};
