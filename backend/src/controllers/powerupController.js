const catchAsync = require('../utils/catchAsync');
const { ApiError } = require('../middleware/error');
const Powerup = require('../models/Powerup');
const User = require('../models/User');
const Participant = require('../models/Participant');

// Get all available power-ups
const getPowerups = catchAsync(async (req, res) => {
    const powerups = await Powerup.find({ isActive: true });
    res.json(powerups);
});

// Get user's power-ups
const getMyPowerups = catchAsync(async (req, res) => {
    const user = await User.findById(req.user.id);
    res.json(user.powerups || []);
});

// Purchase a power-up
const purchasePowerup = catchAsync(async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;
    
    const powerup = await Powerup.findById(id);
    if (!powerup) {
        throw new ApiError(404, 'Power-up not found');
    }
    
    const user = await User.findById(userId);
    if (!user) {
        throw new ApiError(404, 'User not found');
    }
    
    // Check if user has enough XP
    if (user.xp < powerup.cost) {
        throw new ApiError(400, 'Not enough XP to purchase this power-up');
    }
    
    // Deduct XP
    user.xp -= powerup.cost;
    
    // Add power-up to user's inventory
    if (!user.powerups) {
        user.powerups = [];
    }
    user.powerups.push({
        powerupId: powerup._id,
        quantity: 1,
        purchasedAt: new Date()
    });
    
    await user.save();
    
    res.json({
        message: 'Power-up purchased successfully',
        remainingXP: user.xp,
        powerup: {
            id: powerup._id,
            name: powerup.name,
            effect: powerup.effect
        }
    });
});

// Use a power-up
const usePowerup = catchAsync(async (req, res) => {
    const { type, battleId } = req.body;
    const user = await User.findById(req.user.id);
    
    // Check if user has the powerup
    const powerupIndex = user.powerups.findIndex(p => p.type === type && p.count > 0);
    if (powerupIndex === -1) {
        throw new ApiError(400, 'You do not have this powerup');
    }

    // Apply Logic
    if (type === 'Shield') {
        if (!battleId) throw new ApiError(400, 'Battle ID required for Shield');
        const participant = await Participant.findOne({ user: req.user.id, battle: battleId });
        if (!participant) throw new ApiError(404, 'Participant not found');
        participant.hasShield = true;
        await participant.save();
    } else if (type === 'Double XP') {
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 24);
        user.activePowerups.push({ type, expiresAt });
    } else if (type === 'Revive Token') {
         if (!battleId) throw new ApiError(400, 'Battle ID required for Revive');
         const participant = await Participant.findOne({ user: req.user.id, battle: battleId });
         if (!participant) throw new ApiError(404, 'Participant not found');
         if (participant.isActive) throw new ApiError(400, 'You are still active');
         participant.isActive = true;
         participant.hp = 50;
         await participant.save();
    }

    // Consume Powerup
    user.powerups[powerupIndex].count -= 1;
    await user.save();

    res.json({ message: `Used ${type} successfully` });
});

module.exports = {
    getPowerups,
    getMyPowerups,
    purchasePowerup,
    usePowerup
};
