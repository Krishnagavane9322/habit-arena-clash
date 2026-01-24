const cron = require('node-cron');
const Battle = require('../models/Battle');
const Participant = require('../models/Participant');
const CheckIn = require('../models/CheckIn');
const logger = require('../config/logger');

const startCronJobs = () => {
    // Run every day at midnight
    cron.schedule('0 0 * * *', async () => {
        logger.info('Running Daily Cron Job: HP Reduction & Streak Updates');
        
        const activeBattles = await Battle.find({ status: 'active', endDate: { $gte: new Date() } });
        
        for (const battle of activeBattles) {
            const participants = await Participant.find({ battle: battle._id, isActive: true });
            
            // Get yesterday's date range to check if they checked in yesterday
            // Actually, if this runs at midnight, we check for the day that just ended.
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            yesterday.setHours(0,0,0,0);
            
            const endOfYesterday = new Date();
            endOfYesterday.setDate(endOfYesterday.getDate() - 1);
            endOfYesterday.setHours(23,59,59,999);
            
            for (const participant of participants) {
                const checkIn = await CheckIn.findOne({
                    participant: participant._id,
                    date: { $gte: yesterday, $lte: endOfYesterday }
                });

                if (!checkIn) {
                    // Missed check-in
                    // Check if has shield
                    if (participant.hasShield) {
                        participant.hasShield = false; // Consume shield
                        logger.info(`Participant ${participant.user} used shield.`);
                    } else {
                        participant.hp -= 20;
                        participant.streak.current = 0; // Reset streak
                        logger.info(`Participant ${participant.user} lost 20 HP.`);
                    }
                }
                
                if (participant.hp <= 0) {
                    participant.isActive = false; // Eliminated
                    logger.info(`Participant ${participant.user} eliminated from battle ${battle.name}.`);
                }
                
                await participant.save();
            }
        }
        
        // Auto-end battles logic
        const endedBattles = await Battle.find({ status: 'active', endDate: { $lt: new Date() } });
        for (const battle of endedBattles) {
            battle.status = 'completed';
            await battle.save();
            logger.info(`Battle ${battle.name} ended.`);
        }
    });
};

module.exports = startCronJobs;
