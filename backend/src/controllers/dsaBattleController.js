const catchAsync = require('../utils/catchAsync');
const { ApiError } = require('../middleware/error');
const DSABattleMatch = require('../models/DSABattleMatch');
const Problem = require('../models/Problem');
const User = require('../models/User');
const Submission = require('../models/Submission');
const { addExecutionJob, getJobStatus } = require('../queues/codeExecutionQueue');
const plagiarismService = require('../services/plagiarismService');

// Create DSA battle
const createDSABattle = catchAsync(async (req, res) => {
  const { name, mode, problemId, startTime, endTime, maxParticipants } = req.body;
  
  const problem = await Problem.findById(problemId);
  if (!problem) {
    throw new ApiError(404, 'Problem not found');
  }
  
  const battle = await DSABattleMatch.create({
    name,
    mode,
    problem: problemId,
    creator: req.user.id,
    startTime: new Date(startTime),
    endTime: new Date(endTime),
    maxParticipants: maxParticipants || (mode === '1v1' ? 2 : mode === 'group' ? 10 : 16)
  });
  
  // Auto-join creator
  battle.participants.push({
    user: req.user.id,
    joinedAt: new Date()
  });
  
  await battle.save();
  
  res.status(201).json({
    success: true,
    battle
  });
});

// Get all DSA battles
const getDSABattles = catchAsync(async (req, res) => {
  const { mode, status } = req.query;
  
  const filter = {};
  if (mode) filter.mode = mode;
  if (status) filter.status = status;
  
  const battles = await DSABattleMatch.find(filter)
    .populate('creator', 'username avatar')
    .populate('problem', 'title difficulty')
    .populate('participants.user', 'username avatar')
    .sort({ createdAt: -1 })
    .limit(50);
  
  res.json({
    success: true,
    battles
  });
});

// Get single DSA battle
const getDSABattle = catchAsync(async (req, res) => {
  const battle = await DSABattleMatch.findById(req.params.id)
    .populate('creator', 'username avatar')
    .populate('problem')
    .populate('participants.user', 'username avatar level xp')
    .populate('winner', 'username avatar');
  
  if (!battle) {
    throw new ApiError(404, 'Battle not found');
  }
  
  res.json({
    success: true,
    battle
  });
});

// Join DSA battle
const joinDSABattle = catchAsync(async (req, res) => {
  const battle = await DSABattleMatch.findById(req.params.id);
  
  if (!battle) {
    throw new ApiError(404, 'Battle not found');
  }
  
  if (!battle.canJoin(req.user.id)) {
    throw new ApiError(400, 'Cannot join this battle');
  }
  
  battle.participants.push({
    user: req.user.id,
    joinedAt: new Date()
  });
  
  await battle.save();
  
  res.json({
    success: true,
    message: 'Successfully joined battle',
    battle
  });
});

// Submit solution in DSA battle
const submitSolutionInBattle = catchAsync(async (req, res) => {
  const { code, language } = req.body;
  const battleId = req.params.id;
  const userId = req.user.id;
  
  const battle = await DSABattleMatch.findById(battleId).populate('problem');
  
  if (!battle) {
    throw new ApiError(404, 'Battle not found');
  }
  
  if (battle.status !== 'active') {
    throw new ApiError(400, 'Battle is not active');
  }
  
  const participant = battle.participants.find(p => p.user.toString() === userId);
  if (!participant) {
    throw new ApiError(403, 'You are not a participant in this battle');
  }
  
  if (participant.submittedAt) {
    throw new ApiError(400, 'You have already submitted a solution');
  }
  
  // Check for plagiarism
  const plagiarismCheck = await plagiarismService.checkCrossUserPlagiarism(
    userId,
    battle.problem._id,
    code
  );
  
  if (plagiarismCheck.isPlagiarized && plagiarismCheck.highestSimilarity > 90) {
    throw new ApiError(400, 'Code similarity detected. Please submit your own solution.');
  }
  
  // Add to execution queue
  const jobId = await addExecutionJob({
    userId,
    problemId: battle.problem._id,
    code,
    language,
    functionName: req.body.functionName,
    testCases: battle.problem.testCases,
    type: 'submit'
  });
  
  res.json({
    success: true,
    message: 'Solution submitted for evaluation',
    jobId
  });
});

// Check submission status in battle
const checkSubmissionStatus = catchAsync(async (req, res) => {
  const { jobId } = req.params;
  const battleId = req.query.battleId;
  
  const jobStatus = await getJobStatus(jobId);
  
  if (jobStatus.status === 'completed' && jobStatus.result.status === 'accepted') {
    // Update battle participant
    const battle = await DSABattleMatch.findById(battleId);
    if (battle) {
      const participant = battle.participants.find(p => p.user.toString() === req.user.id);
      if (participant && !participant.submittedAt) {
        participant.submittedAt = new Date();
        participant.solveTime = Date.now() - new Date(battle.startTime).getTime();
        participant.attempts += 1;
        
        await battle.save();
      }
    }
  }
  
  res.json({
    success: true,
    ...jobStatus
  });
});

// End DSA battle and calculate rankings
const endDSABattle = catchAsync(async (req, res) => {
  const battle = await DSABattleMatch.findById(req.params.id).populate('participants.user');
  
  if (!battle) {
    throw new ApiError(404, 'Battle not found');
  }
  
  if (battle.creator.toString() !== req.user.id) {
    throw new ApiError(403, 'Only the creator can end the battle');
  }
  
  if (battle.status === 'completed') {
    throw new ApiError(400, 'Battle already completed');
  }
  
  // Calculate rankings
  battle.calculateRankings();
  battle.status = 'completed';
  
  // Award XP to participants
  for (const ranking of battle.rankings) {
    const user = await User.findById(ranking.user);
    if (user) {
      user.xp += ranking.xpAwarded;
      user.level = Math.floor(user.xp / 1000) + 1;
      await user.save();
    }
  }
  
  await battle.save();
  
  res.json({
    success: true,
    message: 'Battle ended',
    rankings: battle.rankings,
    winner: battle.winner
  });
});

// Get leaderboard for a battle
const getBattleLeaderboard = catchAsync(async (req, res) => {
  const battle = await DSABattleMatch.findById(req.params.id)
    .populate('participants.user', 'username avatar level')
    .populate('rankings.user', 'username avatar level');
  
  if (!battle) {
    throw new ApiError(404, 'Battle not found');
  }
  
  res.json({
    success: true,
    leaderboard: battle.rankings.length > 0 ? battle.rankings : battle.participants
  });
});

module.exports = {
  createDSABattle,
  getDSABattles,
  getDSABattle,
  joinDSABattle,
  submitSolutionInBattle,
  checkSubmissionStatus,
  endDSABattle,
  getBattleLeaderboard
};
