const Powerup = require('./src/models/Powerup');
const connectDB = require('./src/config/db');

const powerups = [
    {
        name: "Extra Life",
        description: "Restore 25 HP instantly",
        cost: 500,
        effect: "+25 HP",
        icon: "heart",
        category: "defensive"
    },
    {
        name: "Shield Day",
        description: "Skip one day without losing HP",
        cost: 750,
        effect: "No HP loss for 1 day",
        icon: "shield",
        category: "defensive"
    },
    {
        name: "Double XP",
        description: "Earn 2x XP on your next check-in",
        cost: 400,
        effect: "2x XP next check-in",
        icon: "zap",
        category: "offensive"
    },
    {
        name: "Streak Freeze",
        description: "Protect your streak for one missed day",
        cost: 600,
        effect: "Streak preserved for 1 day",
        icon: "flame",
        category: "defensive"
    }
];

async function seedPowerups() {
    try {
        await connectDB();
        
        console.log('Clearing existing power-ups...');
        await Powerup.deleteMany({});
        
        console.log('Seeding power-ups...');
        await Powerup.insertMany(powerups);
        
        console.log(`✅ Successfully seeded ${powerups.length} power-ups!`);
        process.exit(0);
    } catch (error) {
        console.error('Error seeding power-ups:', error);
        process.exit(1);
    }
}

seedPowerups();
