const User = require('../models/User');
const Badge = require('../models/Badge');
const logger = require('../config/logger');

// Define badge Criteria mapping
// name -> check function
const badgeChecks = {
    'Consistency King': (user) => user.streak.longest >= 30,
    'DSA Destroyer': (user) => user.dsaSolved.length >= 50,
    'Comeback Legend': (user) => false, // Hard to track without more history, placeholder
    'Night Owl': (user) => false, // Need time tracking of submissions
    'Early Bird': (user) => false, 
};

const checkAndAwardBadges = async (userId) => {
    const user = await User.findById(userId).populate('badges');
    const allBadges = await Badge.find({});

    const newBadges = [];

    for (const badgeDef of allBadges) {
        // Check if user already has it
        if (user.badges.find(b => b.name === badgeDef.name)) continue;

        const checkFn = badgeChecks[badgeDef.name];
        if (checkFn && checkFn(user)) {
             user.badges.push(badgeDef._id);
             newBadges.push(badgeDef.name);
             // Create notification logic here ideally
        }
    }

    if (newBadges.length > 0) {
        await user.save();
        logger.info(`User ${user.username} earned badges: ${newBadges.join(', ')}`);
    }
};

module.exports = {
    checkAndAwardBadges
};
