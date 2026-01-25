const cron = require('node-cron');
const Redlock = require('redlock');
const Battle = require('../models/Battle');
const Participant = require('../models/Participant');
const CheckIn = require('../models/CheckIn');
const User = require('../models/User');
const redisClient = require('../config/redis');
const logger = require('../config/logger');

// Initialize Redlock for distributed locking
let redlock;
try {
  const redis = redisClient.getClient();
  redlock = new Redlock([redis], {
    driftFactor: 0.01,
    retryCount: 3,
    retryDelay: 200,
    retryJitter: 200
  });
  logger.info('Redlock initialized for distributed cron jobs');
} catch (error) {
  logger.warn('Redlock not available, cron jobs will run without distributed locking');
}

// Helper function to run cron job with error handling, retry, and distributed lock
const runWithRetry = async (jobName, jobFunction, maxRetries = 3) => {
  // Try to acquire distributed lock
  let lock;
  const lockKey = `cron:lock:${jobName}`;
  const lockTTL = 3600000; // 1 hour
  
  try {
    if (redlock) {
      lock = await redlock.acquire([lockKey], lockTTL);
      logger.info(`Acquired lock for ${jobName}`);
    }
  } catch (error) {
    logger.info(`Could not acquire lock for ${jobName}, another instance is running it`);
    return; // Another instance is running this job
  }
  
  try {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        await jobFunction();
        logger.info(`${jobName} completed successfully`);
        return;
      } catch (error) {
        logger.error(`${jobName} failed (attempt ${attempt}/${maxRetries}):`, error);
        if (attempt === maxRetries) {
          logger.error(`${jobName} failed after ${maxRetries} attempts`);
        } else {
          // Exponential backoff
          await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
        }
      }
    }
  } finally {
    // Release lock
    if (lock) {
      try {
        await lock.release();
        logger.info(`Released lock for ${jobName}`);
      } catch (error) {
        logger.error(`Error releasing lock for ${jobName}:`, error);
      }
    }
  }
};

const startCronJobs = () => {
    // Run every hour for better responsiveness
    cron.schedule('0 * * * *', async () => {
        await runWithRetry('HP Reduction & Streak Updates', async () => {
            logger.info('Running Hourly Cron Job: HP Reduction & Streak Updates');
            
            const activeBattles = await Battle.find({ 
                status: 'active', 
                endDate: { $gte: new Date() } 
            });
            
            logger.info(`Processing ${activeBattles.length} active battles`);
            
            for (const battle of activeBattles) {
                const participants = await Participant.find({ 
                    battle: battle._id, 
                    isActive: true 
                });
                
                // Get yesterday's date range to check if they checked in yesterday
                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                yesterday.setHours(0,0,0,0);
                
                const endOfYesterday = new Date();
                endOfYesterday.setDate(endOfYesterday.getDate() - 1);
                endOfYesterday.setHours(23,59,59,999);
                
                for (const participant of participants) {
                    try {
                        const checkIn = await CheckIn.findOne({
                            participant: participant._id,
                            date: { $gte: yesterday, $lte: endOfYesterday }
                        });

                        if (!checkIn) {
                            // Missed check-in - check for power-ups
                            const user = await User.findById(participant.user);
                            
                            // Check for Time Freeze power-up
                            const timeFreezeActive = user.activePowerups?.some(
                                p => p.type === 'Time Freeze' && new Date(p.expiresAt) > new Date()
                            );
                            
                            if (timeFreezeActive) {
                                logger.info(`Participant ${participant.user} protected by Time Freeze`);
                                continue; // Skip HP reduction
                            }
                            
                            // Check for shield
                            if (participant.hasShield) {
                                participant.hasShield = false; // Consume shield
                                logger.info(`Participant ${participant.user} used shield`);
                            } else {
                                participant.hp -= 20;
                                participant.streak.current = 0; // Reset streak
                                logger.info(`Participant ${participant.user} lost 20 HP`);
                            }
                        }
                        
                        if (participant.hp <= 0) {
                            participant.isActive = false; // Eliminated
                            logger.info(`Participant ${participant.user} eliminated from battle ${battle.name}`);
                        }
                        
                        await participant.save();
                    } catch (participantError) {
                        logger.error(`Error processing participant ${participant._id}:`, participantError);
                        // Continue with next participant
                    }
                }
            }
            
            // Auto-end battles
            const endedBattles = await Battle.find({ 
                status: 'active', 
                endDate: { $lt: new Date() } 
            });
            
            for (const battle of endedBattles) {
                try {
                    battle.status = 'completed';
                    await battle.save();
                    logger.info(`Battle ${battle.name} ended automatically`);
                } catch (battleError) {
                    logger.error(`Error ending battle ${battle._id}:`, battleError);
                }
            }
            
            // Clean up expired power-ups
            try {
                const users = await User.find({
                    'activePowerups.0': { $exists: true }
                });
                
                for (const user of users) {
                    const originalLength = user.activePowerups.length;
                    user.activePowerups = user.activePowerups.filter(
                        p => new Date(p.expiresAt) > new Date()
                    );
                    
                    if (user.activePowerups.length !== originalLength) {
                        await user.save();
                        logger.info(`Cleaned up expired power-ups for user ${user._id}`);
                    }
                }
            } catch (powerupError) {
                logger.error('Error cleaning up power-ups:', powerupError);
            }
        });
    });
    
    logger.info('Cron jobs started successfully');
};

module.exports = startCronJobs;
