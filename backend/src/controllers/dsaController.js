const catchAsync = require('../utils/catchAsync');
const { ApiError } = require('../middleware/error');
const Problem = require('../models/Problem');
const User = require('../models/User');
const Submission = require('../models/Submission');
const jdoodleService = require('../services/jdoodleService');
const localRunnerService = require('../services/localRunnerService');
const antiCheatService = require('../services/antiCheatService');
const logger = require('../config/logger');

const cacheService = require('../services/cacheService');

// Helper function to check and apply Double XP
const applyDoubleXP = (user, baseXP) => {
  const doubleXPActive = user.activePowerups?.some(
    p => p.type === 'Double XP' && new Date(p.expiresAt) > new Date()
  );
  return doubleXPActive ? baseXP * 2 : baseXP;
};

// Get all problems with filters
const getProblems = catchAsync(async (req, res) => {
  const { difficulty, category, search } = req.query;
  const userId = req.user.id;
  
  const filter = { difficulty, category, search };
  
  // Try to get from cache first
  const cachedData = await cacheService.getProblemList(filter);
  let problems;
  
  if (cachedData) {
    problems = cachedData;
  } else {
    const dbFilter = {};
    if (difficulty && difficulty !== 'all') dbFilter.difficulty = difficulty;
    if (category && category !== 'All Topics') dbFilter.category = category;
    if (search) dbFilter.title = { $regex: search, $options: 'i' };
    
    // Optimized: Use aggregation to calculate solvedCount and avoid fetching solvedBy array
    problems = await Problem.aggregate([
      { $match: dbFilter },
      { $sort: { createdAt: -1 } },
      {
        $addFields: {
          solvedCount: { $size: { $ifNull: ["$solvedBy", []] } }
        }
      },
      {
        $project: {
          solution: 0,
          solvedBy: 0 // Exclude potentially large array
        }
      }
    ]);
    
    // Cache for 5 minutes
    await cacheService.setProblemList(filter, problems);
  }
  
  // Get user to check which problems they've solved
  // Optimized: Use lean() and Set for O(1) lookup
  const user = await User.findById(userId).select('dsaSolved').lean();
  const solvedProblemIds = new Set(
    (user.dsaSolved || []).map(s => s.problemId.toString())
  );
  
  // Add isSolved flag and convert solvedBy to count
  const problemsWithStatus = problems.map(problem => ({
    ...problem,
    isSolved: solvedProblemIds.has(problem._id.toString()),
    // Handle both new aggregation result (solvedCount) and cached legacy data (solvedBy array)
    solvedBy: problem.solvedCount ?? (problem.solvedBy?.length || 0),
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
  // Try cache first
  const cached = await cacheService.getDailyChallenge();
  if (cached) {
    return res.json({ success: true, problem: cached });
  }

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
  
  if (dailyChallenge) {
    await cacheService.setDailyChallenge(dailyChallenge);
  }
  
  res.json({
    success: true,
    problem: dailyChallenge
  });
});

// Run code against visible test cases only
const runCode = catchAsync(async (req, res) => {
  const { code, language, input, functionName, testCases: customTestCases } = req.body;
  const problemId = req.params.id;
  const userId = req.user.id;
  
  const problem = await Problem.findById(problemId);
  if (!problem) {
    throw new ApiError(404, 'Problem not found');
  }
  
  // Use custom test cases if provided, otherwise get visible test cases from problem
  let testCasesToRun = [];
  if (customTestCases && Array.isArray(customTestCases) && customTestCases.length > 0) {
    // Normalize field names (frontend uses 'expected', backend/service uses 'expectedOutput')
    testCasesToRun = customTestCases.map(tc => ({
      input: tc.input,
      expectedOutput: tc.expectedOutput || tc.expected || ''
    }));
  } else {
    testCasesToRun = problem.testCases.filter(t => !t.isHidden).slice(0, 3);
  }
  
  console.log(`🚀 [DSA] runCode hit for problem ${problemId}, lang: ${language}`);
  try {
    // Try JDoodle first, then fallback to local runner if limits hit or in development for JS/Python
    let result;
    const isLocalSupported = ['javascript', 'python'].includes(language);
    
    try {
      console.log(`🚀 [DSA] Calling JDoodle runTestCases...`);
      result = await jdoodleService.runTestCases(language, code, testCasesToRun, functionName);
      console.log(`✅ [DSA] JDoodle runTestCases complete`);
      
      // If result contains limit reached error, trigger local fallback
      if (result.testResults.some(r => r.error && r.error.includes('Daily limit reached'))) {
        throw new Error('JDoodle limit reached');
      }
    } catch (jdError) {
      console.log(`⚠️ [DSA] JDoodle failed: ${jdError.message}`);
      if (isLocalSupported) {
        console.log(`⚠️ [DSA] Falling back to Local Runner...`);
        try {
          result = await localRunnerService.runTestCases(language, code, testCasesToRun, functionName);
          console.log(`✅ [DSA] Local Runner complete`);
        } catch (localError) {
          console.log(`❌ [DSA] Local Runner also failed: ${localError.message}`);
          throw jdError; // Throw the original JDoodle error if local also fails
        }
      } else {
        throw jdError;
      }
    }

    console.log(`✅ Execution complete. passed: ${result.passedTests}/${result.totalTests}`);
    
    res.json({
      success: true,
      status: result.status,
      testResults: result.testResults,
      totalTests: result.totalTests,
      passedTests: result.passedTests,
      executionTime: result.executionTime,
      memory: result.memory
    });
  } catch (error) {
    logger.error('Code execution error:', error);
    throw new ApiError(500, `Code execution failed: ${error.message}`);
  }
});

// Submit solution - runs all tests including hidden
const submitSolution = catchAsync(async (req, res) => {
  const { code, language, functionName } = req.body;
  const problemId = req.params.id;
  const userId = req.user.id;
  
  const problem = await Problem.findById(problemId);
  if (!problem) {
    throw new ApiError(404, 'Problem not found');
  }
  
  const user = await User.findById(userId);
  
  // Anti-cheat: Check recent submissions
  const recentSubmissions = await Submission.find({
    user: userId,
    problem: problemId,
    createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Last 24 hours
  }).limit(10).sort({ createdAt: -1 });
  
  // Check for suspicious patterns
  const patternAnalysis = antiCheatService.analyzeSubmissionPattern(recentSubmissions);
  if (patternAnalysis.suspicious) {
    logger.warn(`Suspicious submission pattern detected for user ${userId}`);
    // Don't block, but log for review
  }
  
  // Check code similarity
  if (recentSubmissions.length > 0) {
    const similarityCheck = antiCheatService.checkCodeSimilarity(code, recentSubmissions);
    if (similarityCheck.isSuspicious && similarityCheck.similarityScore === 100) {
      throw new ApiError(400, 'Identical code already submitted. Please try a different approach.');
    }
  }
  
  try {
    // Try JDoodle first, then fallback to local runner if limits hit or in development for JS/Python
    let result;
    const isLocalSupported = ['javascript', 'python'].includes(language);
    
    try {
      result = await jdoodleService.runTestCases(language, code, problem.testCases, functionName);
      
      // If result contains limit reached error, trigger local fallback
      if (result.testResults.some(r => r.error && r.error.includes('Daily limit reached'))) {
        throw new Error('JDoodle limit reached');
      }
    } catch (jdError) {
      if (isLocalSupported) {
        try {
          result = await localRunnerService.runTestCases(language, code, problem.testCases, functionName);
        } catch (localError) {
          throw jdError;
        }
      } else {
        throw jdError;
      }
    }
    
    // Check if already solved
    const alreadySolved = user.dsaSolved.some(
      s => s.problemId.toString() === problemId
    );
    
    let xpEarned = 0;
    let isFirstSolve = false;
    
    // Only award XP if ALL tests pass
    if (result.status === 'accepted' && !alreadySolved) {
      xpEarned = applyDoubleXP(user, problem.xpReward);
      isFirstSolve = true;
      
      // Update user
      user.xp += xpEarned;
      user.dsaSolved.push({
        problemId: problemId,
        solvedAt: new Date()
      });
      
      // Add to problem's solvedBy
      if (!problem.solvedBy.includes(userId)) {
        problem.solvedBy.push(userId);
      }
      
      await user.save();
    }
    
    // Update problem stats
    problem.submissions += 1;
    problem.successRate = (problem.solvedBy.length / problem.submissions) * 100;
    await problem.save();
    
    // Invalidate caches
    await cacheService.invalidateProblems();
    await cacheService.invalidateLeaderboards();
    
    // Create submission record
    const submission = await Submission.create({
      user: userId,
      problem: problemId,
      code,
      language,
      status: result.status,
      testResults: result.testResults,
      totalTests: result.totalTests,
      passedTests: result.passedTests,
      executionTime: result.executionTime,
      memory: result.memory,
      xpEarned,
      isFirstSolve
    });
    
    // Check and award badges
    if (isFirstSolve) {
      const { checkAndAwardBadges } = require('./badgeController');
      await checkAndAwardBadges(userId);
    }
    
    res.json({
      success: true,
      status: result.status,
      message: result.status === 'accepted' 
        ? (isFirstSolve ? `Congratulations! You earned ${xpEarned} XP!` : 'All tests passed!')
        : 'Some tests failed. Keep trying!',
      testResults: result.testResults,
      totalTests: result.totalTests,
      passedTests: result.passedTests,
      executionTime: result.executionTime,
      memory: result.memory,
      xpEarned,
      isFirstSolve,
      submissionId: submission._id
    });
  } catch (error) {
    logger.error('Code submission error:', error);
    
    // Still create a failed submission record
    await Submission.create({
      user: userId,
      problem: problemId,
      code,
      language,
      status: 'runtime_error',
      testResults: [],
      totalTests: problem.testCases.length,
      passedTests: 0,
      executionTime: 0,
      memory: 0,
      xpEarned: 0,
      isFirstSolve: false
    });
    
    throw new ApiError(500, `Code execution failed: ${error.message}`);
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

// Get user's submission history for a problem
const getSubmissionHistory = catchAsync(async (req, res) => {
  const { problemId } = req.params;
  const userId = req.user.id;
  
  const submissions = await Submission.find({
    user: userId,
    problem: problemId
  })
    .sort({ createdAt: -1 })
    .limit(20)
    .select('-code') // Don't return code in list
    .lean();
  
  res.json({
    success: true,
    submissions
  });
});

// Get single submission details
const getSubmission = catchAsync(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  
  const submission = await Submission.findOne({
    _id: id,
    user: userId
  });
  
  if (!submission) {
    throw new ApiError(404, 'Submission not found');
  }
  
  res.json({
    success: true,
    submission
  });
});

module.exports = {
  getProblems,
  getProblem,
  getDailyChallenge,
  runCode,
  submitSolution,
  getLeaderboard,
  getSubmissionHistory,
  getSubmission
};
