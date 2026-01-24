const { Badge } = require('./src/models/Badge');
const connectDB = require('./src/config/db');

const badges = [
    // Streak Badges
    {
        name: "First Steps",
        description: "Complete your first day streak",
        icon: "🔥",
        category: "streak",
        criteria: { type: "streak_days", threshold: 1 },
        rarity: "common"
    },
    {
        name: "Week Warrior",
        description: "Maintain a 7-day streak",
        icon: "⚔️",
        category: "streak",
        criteria: { type: "streak_days", threshold: 7 },
        rarity: "common"
    },
    {
        name: "Month Master",
        description: "Maintain a 30-day streak",
        icon: "👑",
        category: "streak",
        criteria: { type: "streak_days", threshold: 30 },
        rarity: "rare"
    },
    {
        name: "Century Club",
        description: "Maintain a 100-day streak",
        icon: "💯",
        category: "streak",
        criteria: { type: "streak_days", threshold: 100 },
        rarity: "epic"
    },
    {
        name: "Unstoppable",
        description: "Maintain a 365-day streak",
        icon: "🌟",
        category: "streak",
        criteria: { type: "streak_days", threshold: 365 },
        rarity: "legendary"
    },

    // XP Badges
    {
        name: "Novice",
        description: "Earn your first 100 XP",
        icon: "🌱",
        category: "xp",
        criteria: { type: "total_xp", threshold: 100 },
        rarity: "common"
    },
    {
        name: "Rising Star",
        description: "Earn 1,000 XP",
        icon: "⭐",
        category: "xp",
        criteria: { type: "total_xp", threshold: 1000 },
        rarity: "common"
    },
    {
        name: "Power Player",
        description: "Earn 5,000 XP",
        icon: "💪",
        category: "xp",
        criteria: { type: "total_xp", threshold: 5000 },
        rarity: "rare"
    },
    {
        name: "Elite Champion",
        description: "Earn 10,000 XP",
        icon: "🏆",
        category: "xp",
        criteria: { type: "total_xp", threshold: 10000 },
        rarity: "epic"
    },
    {
        name: "Legend",
        description: "Earn 50,000 XP",
        icon: "👑",
        category: "xp",
        criteria: { type: "total_xp", threshold: 50000 },
        rarity: "legendary"
    },

    // Battle Badges
    {
        name: "First Victory",
        description: "Win your first battle",
        icon: "🎯",
        category: "battles",
        criteria: { type: "battles_won", threshold: 1 },
        rarity: "common"
    },
    {
        name: "Battle Tested",
        description: "Win 5 battles",
        icon: "⚡",
        category: "battles",
        criteria: { type: "battles_won", threshold: 5 },
        rarity: "common"
    },
    {
        name: "Conqueror",
        description: "Win 25 battles",
        icon: "🛡️",
        category: "battles",
        criteria: { type: "battles_won", threshold: 25 },
        rarity: "rare"
    },
    {
        name: "Warlord",
        description: "Win 100 battles",
        icon: "⚔️",
        category: "battles",
        criteria: { type: "battles_won", threshold: 100 },
        rarity: "epic"
    },

    // Problem Solving Badges
    {
        name: "Problem Solver",
        description: "Solve your first problem",
        icon: "🧩",
        category: "problems",
        criteria: { type: "problems_solved", threshold: 1 },
        rarity: "common"
    },
    {
        name: "Code Crusher",
        description: "Solve 10 problems",
        icon: "💻",
        category: "problems",
        criteria: { type: "problems_solved", threshold: 10 },
        rarity: "common"
    },
    {
        name: "Algorithm Ace",
        description: "Solve 50 problems",
        icon: "🎓",
        category: "problems",
        criteria: { type: "problems_solved", threshold: 50 },
        rarity: "rare"
    },
    {
        name: "Coding Genius",
        description: "Solve 100 problems",
        icon: "🧠",
        category: "problems",
        criteria: { type: "problems_solved", threshold: 100 },
        rarity: "epic"
    },
    {
        name: "Master Coder",
        description: "Solve 500 problems",
        icon: "🚀",
        category: "problems",
        criteria: { type: "problems_solved", threshold: 500 },
        rarity: "legendary"
    }
];

async function seedBadges() {
    try {
        await connectDB();
        
        console.log('Clearing existing badges...');
        await Badge.deleteMany({});
        
        console.log('Seeding badges...');
        await Badge.insertMany(badges);
        
        console.log(`✅ Successfully seeded ${badges.length} badges!`);
        process.exit(0);
    } catch (error) {
        console.error('Error seeding badges:', error);
        process.exit(1);
    }
}

seedBadges();
