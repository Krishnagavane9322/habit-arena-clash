const Queue = require('bull');
const redisClient = require('../config/redis');
const logger = require('../config/logger');

// Create Bull queue for code execution
const codeExecutionQueue = new Queue('code-execution', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT) || 6379,
    password: process.env.REDIS_PASSWORD || undefined
  },
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000
    },
    removeOnComplete: 100, // Keep last 100 completed jobs
    removeOnFail: 500 // Keep last 500 failed jobs
  }
});

// Event listeners
codeExecutionQueue.on('completed', (job, result) => {
  logger.info(`Job ${job.id} completed successfully`);
});

codeExecutionQueue.on('failed', (job, err) => {
  logger.error(`Job ${job.id} failed:`, err);
});

codeExecutionQueue.on('stalled', (job) => {
  logger.warn(`Job ${job.id} stalled`);
});

// Add job to queue
const addExecutionJob = async (jobData) => {
  const { userId, problemId, code, language, testCases, type = 'run' } = jobData;
  
  // Rate limiting check
  const rateLimitKey = `code-exec-rate:${userId}`;
  const redis = redisClient.getClient();
  const currentCount = await redis.incr(rateLimitKey);
  
  if (currentCount === 1) {
    await redis.expire(rateLimitKey, 60); // 1 minute window
  }
  
  if (currentCount > 10) {
    throw new Error('Rate limit exceeded: Maximum 10 code executions per minute');
  }
  
  // Add job to queue
  const job = await codeExecutionQueue.add({
    userId,
    problemId,
    code,
    language,
    testCases,
    type,
    timestamp: new Date()
  }, {
    priority: type === 'submit' ? 1 : 2, // Submissions have higher priority
    timeout: 60000 // 60 second timeout
  });
  
  logger.info(`Added code execution job ${job.id} for user ${userId}`);
  
  return job.id;
};

// Get job status
const getJobStatus = async (jobId) => {
  const job = await codeExecutionQueue.getJob(jobId);
  
  if (!job) {
    return { status: 'not_found' };
  }
  
  const state = await job.getState();
  const progress = job.progress();
  
  if (state === 'completed') {
    return {
      status: 'completed',
      result: job.returnvalue
    };
  } else if (state === 'failed') {
    return {
      status: 'failed',
      error: job.failedReason
    };
  } else {
    return {
      status: state,
      progress
    };
  }
};

// Get queue stats
const getQueueStats = async () => {
  const [waiting, active, completed, failed, delayed] = await Promise.all([
    codeExecutionQueue.getWaitingCount(),
    codeExecutionQueue.getActiveCount(),
    codeExecutionQueue.getCompletedCount(),
    codeExecutionQueue.getFailedCount(),
    codeExecutionQueue.getDelayedCount()
  ]);
  
  return {
    waiting,
    active,
    completed,
    failed,
    delayed,
    total: waiting + active + delayed
  };
};

// Clean old jobs
const cleanOldJobs = async () => {
  await codeExecutionQueue.clean(24 * 60 * 60 * 1000, 'completed'); // Clean completed jobs older than 24h
  await codeExecutionQueue.clean(7 * 24 * 60 * 60 * 1000, 'failed'); // Clean failed jobs older than 7 days
  logger.info('Cleaned old jobs from code execution queue');
};

module.exports = {
  codeExecutionQueue,
  addExecutionJob,
  getJobStatus,
  getQueueStats,
  cleanOldJobs
};
