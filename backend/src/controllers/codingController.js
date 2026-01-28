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

// Get all unique languages with problem counts and difficulty breakdown
const getLanguages = catchAsync(async (req, res) => {
  const languages = await Problem.aggregate([
    { $match: { language: { $ne: 'dsa' } } },
    {
      $group: {
        _id: '$language',
        problemCount: { $sum: 1 },
        easyCount: {
          $sum: { $cond: [{ $eq: ['$difficulty', 'easy'] }, 1, 0] }
        },
        mediumCount: {
          $sum: { $cond: [{ $eq: ['$difficulty', 'medium'] }, 1, 0] }
        },
        hardCount: {
          $sum: { $cond: [{ $eq: ['$difficulty', 'hard'] }, 1, 0] }
        }
      }
    },
    {
      $project: {
        id: '$_id',
        _id: 0,
        problemCount: 1,
        easyCount: 1,
        mediumCount: 1,
        hardCount: 1
      }
    }
  ]);

  res.json({
    success: true,
    languages
  });
});

// Get problems by language
const getProblems = catchAsync(async (req, res) => {
  const { language, difficulty, topic, search } = req.query;
  const userId = req.user.id;
  
  const filter = {};
  if (language) filter.language = language;
  else filter.language = { $ne: 'dsa' }; // Exclude DSA problems if no language specified
  
  if (difficulty && difficulty !== 'all') filter.difficulty = difficulty.toLowerCase();
  
  // Topic can be category (backend model uses category)
  if (topic && topic !== 'All Topics') {
    filter.$or = [
      { category: topic },
      { topic: topic },
      { tags: topic }
    ];
  }
  
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }
  
  // Fetch problems
  const problems = await Problem.find(filter)
    .select('-solution')
    .sort({ createdAt: -1 })
    .lean();
  
  // Get user's solved problems
  const user = await User.findById(userId).select('dsaSolved');
  const solvedProblemIds = user.dsaSolved.map(s => s.problemId.toString());
  
  // Add status details
  const problemsWithStatus = problems.map(problem => ({
    ...problem,
    id: problem._id,
    isSolved: solvedProblemIds.includes(problem._id.toString()),
    solvedBy: problem.solvedBy?.length || 0,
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

// Run code against visible test cases
const runCode = catchAsync(async (req, res) => {
  const { code, language, input, functionName, testCases: customTestCases } = req.body;
  const problemId = req.params.id;
  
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
  
  console.log(`🚀 [CODING] runCode hit for problem ${problemId}, lang: ${language}`);
  try {
    // Try JDoodle first, then fallback to local runner if limits hit or in development for JS/Python
    let result;
    const isLocalSupported = ['javascript', 'python'].includes(language);
    
    try {
      console.log(`🚀 [CODING] Calling JDoodle runTestCases...`);
      result = await jdoodleService.runTestCases(language, code, testCasesToRun, functionName);
      console.log(`✅ [CODING] JDoodle runTestCases complete`);
      
      // If result contains limit reached error, trigger local fallback
      if (result.testResults.some(r => r.error && r.error.includes('Daily limit reached'))) {
        throw new Error('JDoodle limit reached');
      }
    } catch (jdError) {
      console.log(`⚠️ [CODING] JDoodle failed: ${jdError.message}`);
      if (isLocalSupported) {
        console.log(`⚠️ [CODING] Falling back to Local Runner...`);
        try {
          result = await localRunnerService.runTestCases(language, code, testCasesToRun, functionName);
          console.log(`✅ [CODING] Local Runner complete`);
        } catch (localError) {
          console.log(`❌ [CODING] Local Runner also failed: ${localError.message}`);
          throw jdError;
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

// Submit solution
const submitSolution = catchAsync(async (req, res) => {
  const { code, language, functionName } = req.body;
  const problemId = req.params.id;
  const userId = req.user.id;
  
  // Validate code
  if (!code || code.trim().length < 10) {
    throw new ApiError(400, 'Please provide a valid solution');
  }
  
  const problem = await Problem.findById(problemId);
  if (!problem) {
    throw new ApiError(404, 'Problem not found');
  }
  
  const user = await User.findById(userId);
  
  // Anti-cheat checks
  const recentSubmissions = await Submission.find({
    user: userId,
    problem: problemId,
    createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
  }).limit(10).sort({ createdAt: -1 });
  
  const patternAnalysis = antiCheatService.analyzeSubmissionPattern(recentSubmissions);
  if (patternAnalysis.suspicious) {
    logger.warn(`Suspicious submission pattern detected for user ${userId}`);
  }
  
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
      console.log(`🚀 Submitting solution via JDoodle for problem ${problemId} (${language})`);
      result = await jdoodleService.runTestCases(language, code, problem.testCases, functionName);
      
      // If result contains limit reached error, trigger local fallback
      if (result.testResults.some(r => r.error && r.error.includes('Daily limit reached'))) {
        throw new Error('JDoodle limit reached');
      }
    } catch (jdError) {
      if (isLocalSupported) {
        console.log(`⚠️ JDoodle failed/limited on submission. Falling back to Local Runner...`);
        result = await localRunnerService.runTestCases(language, code, problem.testCases, functionName);
      } else {
        throw jdError;
      }
    }
    
    const alreadySolved = user.dsaSolved.some(
      s => s.problemId && s.problemId.toString() === problemId
    );
    
    let xpEarned = 0;
    let isFirstSolve = false;
    
    // Only award XP if ALL tests pass
    if (result.status === 'accepted' && !alreadySolved) {
      xpEarned = applyDoubleXP(user, problem.xpReward || 50);
      isFirstSolve = true;
      
      user.xp += xpEarned;
      user.level = Math.floor(user.xp / 1000) + 1;
      user.dsaSolved.push({
        problemId: problemId,
        solvedAt: new Date()
      });
      user.markModified('dsaSolved');
      
      if (!problem.solvedBy.includes(userId)) {
        problem.solvedBy.push(userId);
      }
      
      await user.save();
    }
    
    // Update problem stats
    problem.submissions = (problem.submissions || 0) + 1;
    problem.successRate = Math.round((problem.solvedBy.length / problem.submissions) * 100);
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
    
    // Award badges
    if (isFirstSolve) {
      const { checkAndAwardBadges } = require('./badgeController');
      await checkAndAwardBadges(userId);
    }
    
    res.json({
      success: true,
      status: result.status,
      message: result.status === 'accepted'
        ? (isFirstSolve ? `Congratulations! You earned +${xpEarned} XP!` : 'All tests passed!')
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
    
    // Create failed submission record
    await Submission.create({
      user: userId,
      problem: problemId,
      code,
      language: problem.language,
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

// Get submission history
const getSubmissionHistory = catchAsync(async (req, res) => {
  const { problemId } = req.params;
  const userId = req.user.id;
  
  const submissions = await Submission.find({
    user: userId,
    problem: problemId
  })
    .sort({ createdAt: -1 })
    .limit(20)
    .select('-code')
    .lean();
  
  res.json({
    success: true,
    submissions
  });
});

// Get single submission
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
  getLanguages,
  getProblems,
  getProblem,
  runCode,
  submitSolution,
  getSubmissionHistory,
  getSubmission
};
