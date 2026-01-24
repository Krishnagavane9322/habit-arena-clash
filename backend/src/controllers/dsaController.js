const catchAsync = require('../utils/catchAsync');
const { ApiError } = require('../middleware/error');
const Problem = require('../models/Problem');
const User = require('../models/User');

// Get all problems with filters
const getProblems = catchAsync(async (req, res) => {
  const { difficulty, category, search } = req.query;
  const userId = req.user.id;
  
  const filter = {};
  if (difficulty && difficulty !== 'all') filter.difficulty = difficulty;
  if (category && category !== 'All Topics') filter.category = category;
  if (search) filter.title = { $regex: search, $options: 'i' };
  
  // Return all fields including testCases (needed for IDE)
  const problems = await Problem.find(filter)
    .select('-solution') // Only exclude solution
    .sort({ createdAt: -1 })
    .lean();
  
  // Get user to check which problems they've solved
  const user = await User.findById(userId).select('dsaSolved');
  const solvedProblemIds = user.dsaSolved.map(s => s.problemId.toString());
  
  // Add isSolved flag and convert solvedBy to count
  const problemsWithStatus = problems.map(problem => ({
    ...problem,
    isSolved: solvedProblemIds.includes(problem._id.toString()),
    solvedBy: problem.solvedBy.length, // Convert array to count
    participants: problem.submissions || 0
  }));
  
  res.json({
    success: true,
    problems: problemsWithStatus
  });
});

// Get single problem
const getProblem = catchAsync(async (req, res) => {
  const problem = await Problem.findById(req.params.id)
    .select('-solution'); // Don't send solution to frontend
  
  if (!problem) {
    throw new ApiError(404, 'Problem not found');
  }
  
  res.json({
    success: true,
    problem
  });
});

// Get daily challenge
const getDailyChallenge = catchAsync(async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  let dailyChallenge = await Problem.findOne({
    isDailyChallenge: true,
    dailyChallengeDate: { $gte: today }
  }).select('-solution');
  
  // If no daily challenge for today, pick a random one
  if (!dailyChallenge) {
    const randomProblem = await Problem.aggregate([
      { $sample: { size: 1 } }
    ]);
    
    if (randomProblem.length > 0) {
      dailyChallenge = randomProblem[0];
      // Mark it as daily challenge
      await Problem.findByIdAndUpdate(dailyChallenge._id, {
        isDailyChallenge: true,
        dailyChallengeDate: today
      });
    }
  }
  
  res.json({
    success: true,
    problem: dailyChallenge
  });
});

// Submit solution
const submitSolution = catchAsync(async (req, res) => {
  const { code } = req.body;
  const problemId = req.params.id;
  
  const problem = await Problem.findById(problemId);
  if (!problem) {
    throw new ApiError(404, 'Problem not found');
  }
  
  // Update problem stats
  problem.submissions += 1;
  
  // Check if user already solved this
  const user = await User.findById(req.user.id);
  const alreadySolved = user.dsaSolved.some(
    s => s.problemId.toString() === problemId
  );
  
  if (!alreadySolved) {
    // Add to solved problems
    user.dsaSolved.push({
      problemId: problemId,
      solvedAt: new Date()
    });
    
    // Award XP
    user.xp += problem.xpReward;
    
    // Add to problem's solvedBy
    problem.solvedBy.push(user._id);
    problem.successRate = (problem.solvedBy.length / problem.submissions) * 100;
    
    await user.save();
    await problem.save();
    
    // Check and award badges
    const { checkAndAwardBadges } = require('./badgeController');
    await checkAndAwardBadges(req.user.id);
    
    res.json({
      success: true,
      message: 'Solution submitted successfully!',
      xpEarned: problem.xpReward,
      firstSolve: true
    });
  } else {
    await problem.save();
    res.json({
      success: true,
      message: 'Solution submitted!',
      xpEarned: 0,
      firstSolve: false
    });
  }
});

// Get leaderboard (top users by XP)
const getLeaderboard = catchAsync(async (req, res) => {
  const limit = parseInt(req.query.limit) || 50;
  
  // Get top users sorted by XP
  const users = await User.find({})
    .select('name username email avatar xp level dsaSolved statistics streak')
    .sort({ xp: -1 })
    .limit(limit)
    .lean();
  
  // Format leaderboard entries
  const leaderboard = users.map((user, index) => ({
    rank: index + 1,
    previousRank: index + 1, // TODO: Track rank changes over time
    userId: user._id,
    username: user.username,
    avatar: user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`,
    level: user.level || 1,
    totalXp: user.xp || 0,
    problemsSolved: user.dsaSolved?.length || 0,
    battlesWon: user.statistics?.battlesWon || 0,
    winStreak: user.streak?.current || 0,
    badges: [] // TODO: Implement badges
  }));
  
  res.json({
    success: true,
    leaderboard
  });
});

module.exports = {
  getProblems,
  getProblem,
  getDailyChallenge,
  submitSolution,
  getLeaderboard
};
