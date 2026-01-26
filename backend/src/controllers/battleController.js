const catchAsync = require('../utils/catchAsync');
const { ApiError } = require('../middleware/error');
const Battle = require('../models/Battle');
const Participant = require('../models/Participant');
const CheckIn = require('../models/CheckIn');
const User = require('../models/User');

const createBattle = catchAsync(async (req, res) => {
  const battle = await Battle.create({
    ...req.body,
    creator: req.user.id,
  });
  
  // Auto-join creator
  await Participant.create({
      user: req.user.id,
      battle: battle._id,
      isActive: true
  });

  res.status(201).json(battle);
});

const getBattles = catchAsync(async (req, res) => {
  const userId = req.user?.id;
  
  // Build query to filter battles
  let query = {};
  
  if (userId) {
    // Show public battles OR battles user created OR battles user joined
    const userParticipations = await Participant.find({ user: userId }).select('battle');
    const participantBattleIds = userParticipations.map(p => p.battle);
    
    query = {
      $or: [
        { visibility: 'public' },
        { creator: userId },
        { _id: { $in: participantBattleIds } }
      ]
    };
  } else {
    // Not logged in - only show public battles
    query = { visibility: 'public' };
  }
  
  const battles = await Battle.find(query)
    .populate('creator', 'username avatar')
    .sort({ createdAt: -1 });

  const battleIds = battles.map(b => b._id);

  // Optimized: Fetch all participant counts in one aggregation query
  // This replaces N queries (where N is number of battles) with 1 query
  const participantCounts = await Participant.aggregate([
    {
      $match: {
        battle: { $in: battleIds },
        isActive: true
      }
    },
    {
      $group: {
        _id: '$battle',
        count: { $sum: 1 }
      }
    }
  ]);

  // Create a map for O(1) lookup
  const countMap = participantCounts.reduce((acc, curr) => {
    acc[curr._id.toString()] = curr.count;
    return acc;
  }, {});
  
  const now = new Date();
  
  // Get participant counts and update status for each battle
  const battlesWithCounts = battles.map((battle) => {
    const participantCount = countMap[battle._id.toString()] || 0;
    
    // Calculate status based on dates
    const start = new Date(battle.startDate);
    const end = new Date(battle.endDate);
    let status = battle.status;
    
    if (now < start) {
      status = 'upcoming';
    } else if (now >= start && now <= end) {
      status = 'active';
    } else {
      status = 'completed';
    }
    
    return {
      ...battle.toObject(),
      currentParticipants: participantCount,
      status
    };
  });
  
  res.json(battlesWithCounts);
});

const getBattle = catchAsync(async (req, res) => {
  const battle = await Battle.findById(req.params.id).populate('creator', 'username');
  if (!battle) {
    throw new ApiError(404, 'Battle not found');
  }
  
  // Calculate and update status based on dates
  const now = new Date();
  const start = new Date(battle.startDate);
  const end = new Date(battle.endDate);
  
  if (now < start) {
    battle.status = 'upcoming';
  } else if (now >= start && now <= end) {
    battle.status = 'active';
  } else {
    battle.status = 'completed';
  }
  
  await battle.save();
  
  res.json(battle);
});

const joinBattle = catchAsync(async (req, res) => {
  const battle = await Battle.findById(req.params.id);
  if (!battle) {
    throw new ApiError(404, 'Battle not found');
  }
  
  // Check registration deadline
  if (battle.registrationDeadline) {
    const now = new Date();
    const deadline = new Date(battle.registrationDeadline);
    if (now > deadline) {
      throw new ApiError(400, 'Registration deadline has passed');
    }
  }
  
  const existingParticipant = await Participant.findOne({ user: req.user.id, battle: battle._id });
  if (existingParticipant) {
      if (!existingParticipant.isActive) {
          existingParticipant.isActive = true;
          await existingParticipant.save();
          return res.json(existingParticipant);
      }
      throw new ApiError(400, 'Already joined');
  }

  const count = await Participant.countDocuments({ battle: battle._id });
  if (count >= battle.maxParticipants) {
      throw new ApiError(400, 'Battle is full');
  }

  const participant = await Participant.create({
    user: req.user.id,
    battle: battle._id,
  });

  res.status(201).json(participant);
});

const leaveBattle = catchAsync(async (req, res) => {
  const battle = await Battle.findById(req.params.id);
  if (!battle) {
    throw new ApiError(404, 'Battle not found');
  }
  
  const participant = await Participant.findOne({ user: req.user.id, battle: battle._id });
  if (!participant) {
    throw new ApiError(404, 'You are not a participant of this battle');
  }
  
  if (!participant.isActive) {
    throw new ApiError(400, 'You have already left this battle');
  }
  
  // Set participant as inactive (preserves stats)
  participant.isActive = false;
  await participant.save();
  
  res.json({ 
    success: true, 
    message: 'Successfully left the battle',
    participant
  });
});

const checkIn = catchAsync(async (req, res) => {
    const battleId = req.params.id;
    const participant = await Participant.findOne({ user: req.user.id, battle: battleId });
    
    if (!participant) {
        throw new ApiError(403, 'Not a participant of this battle');
    }

    // Check if already checked in today
    const startOfDay = new Date();
    startOfDay.setHours(0,0,0,0);
    const endOfDay = new Date();
    endOfDay.setHours(23,59,59,999);

    const existingCheckIn = await CheckIn.findOne({
        participant: participant._id,
        date: { $gte: startOfDay, $lte: endOfDay }
    });

    if (existingCheckIn) {
        throw new ApiError(400, 'Already checked in today');
    }

    const checkIn = await CheckIn.create({
        participant: participant._id,
        battle: battleId,
        user: req.user.id,
        note: req.body.note,
        image: req.body.image
    });

    // Base XP for check-in
    let baseXP = 20;
    
    // Auto-increment streak with consecutive day checking
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);
    
    const lastCheckIn = await CheckIn.findOne({
        participant: participant._id
    }).sort({ createdAt: -1 }).skip(1);
    
    if (lastCheckIn && new Date(lastCheckIn.createdAt) >= yesterday) {
        // Consecutive day - increment streak
        participant.streak.current += 1;
    } else if (!lastCheckIn || new Date(lastCheckIn.createdAt) < yesterday) {
        // Missed days or first check-in - reset to 1
        participant.streak.current = 1;
    }
    
    if (participant.streak.current > participant.streak.longest) {
        participant.streak.longest = participant.streak.current;
    }
    
    // Add streak bonus XP (2 XP per streak day)
    const streakBonus = participant.streak.current * 2;
    baseXP += streakBonus;
    
    // Check for Double XP power-up
    const user = await User.findById(req.user.id);
    const doubleXPActive = user.activePowerups?.some(
        p => p.type === 'Double XP' && new Date(p.expiresAt) > new Date()
    );
    
    const finalXP = doubleXPActive ? baseXP * 2 : baseXP;
    
    // Award XP
    participant.xp += finalXP;
    await participant.save();

    // Update User global stats and sync streak
    user.xp += finalXP;
    user.streak = participant.streak; // Sync streak to user
    await user.save();

    // Check and award badges
    const { checkAndAwardBadges } = require('./badgeController');
    await checkAndAwardBadges(req.user.id);

    res.status(201).json({
        ...checkIn.toObject(),
        xpEarned: finalXP,
        streakBonus,
        doubleXPApplied: doubleXPActive
    });
});

const getParticipants = catchAsync(async (req, res) => {
    const participants = await Participant.find({ battle: req.params.id, isActive: true })
        .populate('user', 'username avatar level xp')
        .sort({ xp: -1 });
    res.json(participants);
});

const getLeaderboard = catchAsync(async (req, res) => {
    const participants = await Participant.find({ battle: req.params.id })
        .populate('user', 'username')
        .sort({ xp: -1 });
    res.json(participants);
});

const endBattle = catchAsync(async (req, res) => {
    const battle = await Battle.findById(req.params.id);
    if (!battle) {
        throw new ApiError(404, 'Battle not found');
    }

    // Get all participants sorted by XP
    const participants = await Participant.find({ battle: battle._id })
        .populate('user')
        .sort({ xp: -1 });

    if (participants.length === 0) {
        throw new ApiError(400, 'No participants in battle');
    }

    // Winner is the participant with highest XP
    const winnerId = participants[0].user._id.toString();

    // Update statistics for all participants
    for (const participant of participants) {
        const user = await User.findById(participant.user._id);
        
        if (participant.user._id.toString() === winnerId) {
            // Winner
            user.statistics.battlesWon += 1;
            user.wins += 1;
            user.streak.current += 1;
            if (user.streak.current > user.streak.longest) {
                user.streak.longest = user.streak.current;
            }
            if (user.streak.current > user.statistics.bestStreak) {
                user.statistics.bestStreak = user.streak.current;
            }
        } else {
            // Loser
            user.statistics.battlesLost += 1;
            user.losses += 1;
            user.streak.current = 0;
        }
        
        await user.save();
    }

    // Update battle status
    battle.status = 'completed';
    await battle.save();

    res.json({ success: true, message: 'Battle ended', winner: participants[0].user.username });
});

// Add problem to battle
const addProblemToBattle = catchAsync(async (req, res) => {
    const { problemId, problemType, xpReward } = req.body;
    const battle = await Battle.findById(req.params.id);
    
    if (!battle) {
        throw new ApiError(404, 'Battle not found');
    }
    
    // Check if user is creator
    if (battle.creator.toString() !== req.user.id) {
        throw new ApiError(403, 'Only battle creator can add problems');
    }
    
    // Check if problem already exists
    const exists = battle.problems.some(p => p.problemId.toString() === problemId);
    if (exists) {
        throw new ApiError(400, 'Problem already added to battle');
    }
    
    battle.problems.push({
        problemId,
        problemType: problemType || 'dsa',
        xpReward: xpReward || 50
    });
    
    await battle.save();
    res.json({ success: true, message: 'Problem added to battle', battle });
});

// Remove problem from battle
const removeProblemFromBattle = catchAsync(async (req, res) => {
    const battle = await Battle.findById(req.params.id);
    
    if (!battle) {
        throw new ApiError(404, 'Battle not found');
    }
    
    if (battle.creator.toString() !== req.user.id) {
        throw new ApiError(403, 'Only battle creator can remove problems');
    }
    
    battle.problems = battle.problems.filter(
        p => p.problemId.toString() !== req.params.problemId
    );
    
    await battle.save();
    res.json({ success: true, message: 'Problem removed from battle' });
});

// Get battle problems
const getBattleProblems = catchAsync(async (req, res) => {
    const battle = await Battle.findById(req.params.id)
        .populate('problems.problemId');
    
    if (!battle) {
        throw new ApiError(404, 'Battle not found');
    }
    
    res.json(battle.problems);
});

// Delete battle
const deleteBattle = catchAsync(async (req, res) => {
    const battle = await Battle.findById(req.params.id);
    
    if (!battle) {
        throw new ApiError(404, 'Battle not found');
    }
    
    if (battle.creator.toString() !== req.user.id) {
        throw new ApiError(403, 'Only battle creator can delete battle');
    }
    
    // Delete all participants
    await Participant.deleteMany({ battle: battle._id });
    
    // Delete battle
    await Battle.findByIdAndDelete(req.params.id);
    
    res.json({ success: true, message: 'Battle deleted successfully' });
});

module.exports = {
  createBattle,
  getBattles,
  getBattle,
  joinBattle,
  leaveBattle,
  checkIn,
  getParticipants,
  getLeaderboard,
  endBattle,
  addProblemToBattle,
  removeProblemFromBattle,
  getBattleProblems,
  deleteBattle
};
