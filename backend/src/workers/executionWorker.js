const { codeExecutionQueue } = require('../queues/codeExecutionQueue');
const jdoodleService = require('../services/jdoodleService');
const Submission = require('../models/Submission');
const User = require('../models/User');
const Problem = require('../models/Problem');
const logger = require('../config/logger');

// Process code execution jobs
codeExecutionQueue.process(async (job) => {
  const { userId, problemId, code, language, testCases, type, functionName } = job.data;
  
  logger.info(`Processing code execution job ${job.id} for user ${userId}`);
  
  try {
    // Update progress
    job.progress(10);
    
    // Execute code against test cases
    const result = await jdoodleService.runTestCases(language, code, testCases, functionName);
    
    job.progress(80);
    
    // If this is a submission (not just a run), save to database
    if (type === 'submit') {
      const user = await User.findById(userId);
      const problem = await Problem.findById(problemId);
      
      if (!user || !problem) {
        throw new Error('User or problem not found');
      }
      
      // Check if already solved
      const alreadySolved = user.dsaSolved.some(
        s => s.problemId && s.problemId.toString() === problemId
      );
      
      let xpEarned = 0;
      let isFirstSolve = false;
      
      // Only award XP if ALL tests pass
      if (result.status === 'accepted' && !alreadySolved) {
        // Check for Double XP power-up
        const doubleXPActive = user.activePowerups?.some(
          p => p.type === 'Double XP' && new Date(p.expiresAt) > new Date()
        );
        
        xpEarned = doubleXPActive ? (problem.xpReward || 50) * 2 : (problem.xpReward || 50);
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
      
      // Create submission record
      await Submission.create({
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
      
      job.progress(100);
      
      return {
        ...result,
        xpEarned,
        isFirstSolve,
        message: result.status === 'accepted'
          ? (isFirstSolve ? `Congratulations! You earned +${xpEarned} XP!` : 'All tests passed!')
          : 'Some tests failed. Keep trying!'
      };
    }
    
    job.progress(100);
    
    return result;
  } catch (error) {
    logger.error(`Code execution job ${job.id} failed:`, error);
    
    // Create failed submission record if this was a submit
    if (type === 'submit') {
      try {
        const problem = await Problem.findById(problemId);
        await Submission.create({
          user: userId,
          problem: problemId,
          code,
          language,
          status: 'runtime_error',
          testResults: [],
          totalTests: problem?.testCases?.length || 0,
          passedTests: 0,
          executionTime: 0,
          memory: 0,
          xpEarned: 0,
          isFirstSolve: false
        });
      } catch (dbError) {
        logger.error('Failed to create error submission record:', dbError);
      }
    }
    
    throw error;
  }
});

logger.info('Code execution worker started');

module.exports = codeExecutionQueue;
