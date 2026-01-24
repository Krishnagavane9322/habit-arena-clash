const { Badge, UserBadge } = require('../models/Badge');
const User = require('../models/User');
const { createNotification } = require('./notificationController');

// Auto-check and award badges to a user
exports.checkAndAwardBadges = async (userId) => {
    try {
        const user = await User.findById(userId);
        if (!user) return;

        // Get all badges
        const allBadges = await Badge.find();
        
        // Get user's current badges
        const userBadges = await UserBadge.find({ user: userId }).populate('badge');
        const earnedBadgeIds = userBadges.map(ub => ub.badge._id.toString());

        // Check each badge criteria
        for (const badge of allBadges) {
            // Skip if user already has this badge
            if (earnedBadgeIds.includes(badge._id.toString())) {
                continue;
            }

            let qualifies = false;

            switch (badge.criteria.type) {
                case 'streak_days':
                    qualifies = user.streak.longest >= badge.criteria.threshold;
                    break;
                case 'total_xp':
                    qualifies = user.xp >= badge.criteria.threshold;
                    break;
                case 'battles_won':
                    qualifies = user.wins >= badge.criteria.threshold;
                    break;
                case 'problems_solved':
                    qualifies = user.problemsSolved?.length >= badge.criteria.threshold;
                    break;
                case 'friends_count':
                    // Will implement when friends system is ready
                    qualifies = false;
                    break;
                default:
                    qualifies = false;
            }

            // Award badge if qualified
            if (qualifies) {
                await UserBadge.create({
                    user: userId,
                    badge: badge._id
                });

                // Send notification
                await createNotification(
                    userId,
                    'badge_earned',
                    '🏆 New Badge Earned!',
                    `You've earned the "${badge.name}" badge!`,
                    '/profile',
                    { badgeId: badge._id.toString() }
                );
            }
        }
    } catch (error) {
        console.error('Error checking badges:', error);
    }
};

// Get all badges
exports.getAllBadges = async (req, res) => {
    const badges = await Badge.find().sort({ rarity: -1, createdAt: 1 });
    res.json(badges);
};

// Get user's badges
exports.getUserBadges = async (req, res) => {
    const userId = req.params.userId || req.user.id;
    const userBadges = await UserBadge.find({ user: userId })
        .populate('badge')
        .sort({ earnedAt: -1 });
    
    res.json(userBadges);
};

// Create a new badge (admin only)
exports.createBadge = async (req, res) => {
    const badge = await Badge.create(req.body);
    res.status(201).json(badge);
};
