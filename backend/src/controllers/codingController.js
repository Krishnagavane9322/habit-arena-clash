const catchAsync = require('../utils/catchAsync');
const { ApiError } = require('../middleware/error');
const Problem = require('../models/Problem');
const User = require('../models/User');

// Get problems by language
const getProblems = catchAsync(async (req, res) => {
  const { language, difficulty, topic, search } = req.query;
  const userId = req.user.id;
  
  const filter = { language: language || 'javascript' }; // Default to JavaScript
  if (difficulty && difficulty !== 'all') filter.difficulty = difficulty.toLowerCase();
  if (topic && topic !== 'All Topics') filter.category = topic;
  if (search) filter.title = { $regex: search, $options: 'i' };
  
  // Fetch problems
  const problems = await Problem.find(filter)
    .select('-solution')
    .sort({ createdAt: -1 })
    .lean();
  
  // Get user's solved problems
  const user = await User.findById(userId).select('dsaSolved');
  const solvedProblemIds = user.dsaSolved.map(s => s.problemId.toString());
  
  // Add isSolved flag
  const problemsWithStatus = problems.map(problem => ({
    ...problem,
    isSolved: solvedProblemIds.includes(problem._id.toString()),
    solvedBy: problem.solvedBy.length,
    participants: problem.submissions || 0
  }));
  
  res.json({
    success: true,
    problems: problemsWithStatus
  });
});

// Get single problem
const getProblem = catchAsync(async (req, res) => {
  const problem = await Problem.findById(req.params.id).select('-solution');
  
  if (!problem) {
    throw new ApiError(404, 'Problem not found');
  }
  
  res.json({
    success: true,
    problem
  });
});

// Submit solution
const submitSolution = catchAsync(async (req, res) => {
  const { code } = req.body;
  const problemId = req.params.id;
  const userId = req.user.id;
  
  // Validate code
  if (!code || code.trim().length < 10) {
    throw new ApiError(400, 'Please provide a valid solution');
  }
  
  // Try to find problem in database
  let problem = await Problem.findOne({ id: problemId });
  const user = await User.findById(userId);
  
  // If problem doesn't exist in DB (mock data only), use default values
  if (!problem) {
    // Check if already solved
    const alreadySolved = user.dsaSolved.some(
      s => s.problemId && (s.problemId.toString() === problemId || s.problemId === problemId)
    );
    
    let xpEarned = 0;
    let firstSolve = false;
    
    if (!alreadySolved) {
      xpEarned = 50; // Default XP
      firstSolve = true;
      
      user.xp += xpEarned;
      user.level = Math.floor(user.xp / 1000) + 1;
      // Store as plain object to avoid ObjectId casting
      user.dsaSolved.push({
        problemId: problemId, // Store string directly
        solvedAt: new Date()
      });
      // Use markModified to ensure Mongoose saves the array
      user.markModified('dsaSolved');
      await user.save();
      
      // Check and award badges
      const { checkAndAwardBadges } = require('./badgeController');
      await checkAndAwardBadges(userId);
    }
    
    return res.json({
      success: true,
      firstSolve,
      xpEarned,
      message: firstSolve 
        ? `Congratulations! You earned ${xpEarned} XP!` 
        : 'Solution submitted successfully!'
    });
  }
  
  // Problem exists in DB - normal flow
  const alreadySolved = user.dsaSolved.some(
    s => s.problemId && s.problemId.toString() === problem._id.toString()
  );
  
  const isValidSubmission = code.trim() !== problem.starterCode?.trim() && 
                           code.length > 20;
  
  if (!isValidSubmission) {
    throw new ApiError(400, 'Please write a valid solution before submitting');
  }
  
  let xpEarned = 0;
  let firstSolve = false;
  
  if (!alreadySolved) {
    xpEarned = problem.xpReward || 50;
    firstSolve = true;
    
    user.xp += xpEarned;
    user.level = Math.floor(user.xp / 1000) + 1;
    user.dsaSolved.push({
      problemId: problem._id,
      solvedAt: new Date()
    });
    await user.save();
    
    if (!problem.solvedBy.includes(userId)) {
      problem.solvedBy.push(userId);
    }
  }
  
  problem.submissions = (problem.submissions || 0) + 1;
  problem.successRate = Math.round((problem.solvedBy.length / problem.submissions) * 100);
  await problem.save();
  
  res.json({
    success: true,
    firstSolve,
    xpEarned,
    message: firstSolve 
      ? `Congratulations! You earned +${xpEarned} XP!` 
      : 'Solution submitted successfully!'
  });
});

module.exports = {
  getProblems,
  getProblem,
  submitSolution
};
