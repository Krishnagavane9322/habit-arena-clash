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
    
    // Add power-up to user's inventory (unified schema)
    if (!user.powerups) {
        user.powerups = [];
    }
    
    // Find existing power-up or create new entry
    const existingPowerup = user.powerups.find(p => p.type === powerup.name);
    if (existingPowerup) {
        existingPowerup.quantity += 1;
    } else {
        user.powerups.push({
            type: powerup.name,
            quantity: 1
        });
    }
    
    await user.save();
    
    res.json({
        success: true,
        message: 'Power-up purchased successfully',
        remainingXP: user.xp,
        powerup: {
            id: powerup._id,
            name: powerup.name,
            effect: powerup.effect,
            quantity: existingPowerup ? existingPowerup.quantity : 1
        }
    });
});

// Use a power-up
const usePowerup = catchAsync(async (req, res) => {
    const { type, battleId } = req.body;
    const user = await User.findById(req.user.id);
    
    // Check if user has the powerup
    const powerupIndex = user.powerups.findIndex(p => p.type === type && p.quantity > 0);
    if (powerupIndex === -1) {
        throw new ApiError(400, 'You do not have this powerup');
    }
    
    const powerup = user.powerups[powerupIndex];
    
    // Check cooldown
    if (powerup.cooldownUntil && new Date() < powerup.cooldownUntil) {
        const remainingTime = Math.ceil((powerup.cooldownUntil - new Date()) / 1000 / 60);
        throw new ApiError(400, `Power-up on cooldown. Available in ${remainingTime} minutes.`);
    }

    // Apply Logic based on type
    if (type === 'Shield') {
        if (!battleId) throw new ApiError(400, 'Battle ID required for Shield');
        const participant = await Participant.findOne({ user: req.user.id, battle: battleId });
        if (!participant) throw new ApiError(404, 'Participant not found');
        if (participant.hasShield) throw new ApiError(400, 'Shield already active');
        participant.hasShield = true;
        await participant.save();
        
        // Set cooldown (24 hours)
        powerup.cooldownUntil = new Date(Date.now() + 24 * 60 * 60 * 1000);
        
    } else if (type === 'Double XP') {
        // Check if Double XP already active
        const alreadyActive = user.activePowerups?.some(
            p => p.type === 'Double XP' && new Date(p.expiresAt) > new Date()
        );
        if (alreadyActive) {
            throw new ApiError(400, 'Double XP already active');
        }
        
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 24);
        user.activePowerups.push({ 
            type, 
            activatedAt: new Date(),
            expiresAt 
        });
        
    } else if (type === 'Revive Token') {
         if (!battleId) throw new ApiError(400, 'Battle ID required for Revive');
         const participant = await Participant.findOne({ user: req.user.id, battle: battleId });
         if (!participant) throw new ApiError(404, 'Participant not found');
         if (participant.isActive) throw new ApiError(400, 'You are still active');
         participant.isActive = true;
         participant.hp = 50;
         await participant.save();
         
    } else if (type === 'Time Freeze') {
        // Check if Time Freeze already active
        const alreadyActive = user.activePowerups?.some(
            p => p.type === 'Time Freeze' && new Date(p.expiresAt) > new Date()
        );
        if (alreadyActive) {
            throw new ApiError(400, 'Time Freeze already active');
        }
        
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 24);
        user.activePowerups.push({ 
            type, 
            activatedAt: new Date(),
            expiresAt 
        });
    }

    // Consume Powerup
    powerup.quantity -= 1;
    powerup.lastUsedAt = new Date();
    
    await user.save();

    res.json({ 
        success: true,
        message: `Used ${type} successfully`,
        remainingQuantity: powerup.quantity
    });
});

module.exports = {
    getPowerups,
    getMyPowerups,
    purchasePowerup,
    usePowerup
};
