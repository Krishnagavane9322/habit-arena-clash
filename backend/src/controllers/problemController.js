const catchAsync = require('../utils/catchAsync');
const { ApiError } = require('../middleware/error');
const Problem = require('../models/Problem');
const User = require('../models/User');

// Get all problems with user's solved status
const getProblems = catchAsync(async (req, res) => {
  const userId = req.user.id;
  
  // Fetch all problems
  const problems = await Problem.find({}).select('-solution').lean();
  
  // Get user to check which problems they've solved
  const user = await User.findById(userId).select('dsaSolved');
  // Optimization: Use Set for O(1) lookup instead of Array.includes which is O(N)
  const solvedProblemIds = new Set(user.dsaSolved.map(s => s.problemId.toString()));
  
  // Add isSolved flag to each problem
  const problemsWithStatus = problems.map(problem => ({
    ...problem,
    isSolved: solvedProblemIds.has(problem._id.toString()),
    solvedBy: problem.solvedBy.length, // Convert array to count
    participants: problem.submissions || 0
  }));
  
  res.json({
    success: true,
    problems: problemsWithStatus
  });
});

// Submit solution for a problem
const submitSolution = catchAsync(async (req, res) => {
  const { id: problemId } = req.params;
  const { code } = req.body;
  const userId = req.user.id;
  
  // Validate code is provided
  if (!code || code.trim().length < 10) {
    throw new ApiError(400, 'Please provide a valid solution');
  }
  
  // Find the problem
  const problem = await Problem.findById(problemId);
  if (!problem) {
    throw new ApiError(404, 'Problem not found');
  }
  
  // Find the user
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  
  // Check if user already solved this problem
  const alreadySolved = user.dsaSolved.some(
    s => s.problemId.toString() === problemId
  );
  
  // Simple validation: check if code is modified from starter
  const isValidSubmission = code.trim() !== problem.starterCode?.trim() && 
                           code.length > 20 &&
                           code.includes('return');
  
  if (!isValidSubmission) {
    throw new ApiError(400, 'Please write a valid solution before submitting');
  }
  
  // Award XP only if this is the first solve
  let xpEarned = 0;
  let firstSolve = false;
  
  if (!alreadySolved) {
    xpEarned = problem.xpReward || 50;
    firstSolve = true;
    
    // Update user: add XP and mark problem as solved
    user.xp += xpEarned;
    user.level = Math.floor(user.xp / 1000) + 1;
    user.dsaSolved.push({
      problemId: problem._id,
      solvedAt: new Date()
    });
    await user.save();
    
    // Update problem: add user to solvedBy array
    if (!problem.solvedBy.includes(userId)) {
      problem.solvedBy.push(userId);
    }
  }
  
  // Update problem submission count
  problem.submissions = (problem.submissions || 0) + 1;
  problem.successRate = Math.round((problem.solvedBy.length / problem.submissions) * 100);
  await problem.save();
  
  res.json({
    success: true,
    firstSolve,
    xpEarned,
    message: firstSolve 
      ? `Congratulations! You earned ${xpEarned} XP!` 
      : 'Solution submitted successfully!'
  });
});

// Get leaderboard (top users by XP)
const getLeaderboard = catchAsync(async (req, res) => {
  const limit = parseInt(req.query.limit) || 50;
  
  // Get top users sorted by XP
  const users = await User.find({})
    .select('name username email avatar xp level dsaSolved statistics')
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
  submitSolution,
  getLeaderboard
};
