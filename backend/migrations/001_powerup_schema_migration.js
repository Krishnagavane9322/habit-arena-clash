const User = require('../models/User');
const logger = require('../config/logger');

/**
 * Migration: Standardize power-up schema
 * 
 * This migration converts the old power-up schema to the new unified format:
 * Old: { powerupId, quantity, purchasedAt }
 * New: { type, quantity, lastUsedAt, cooldownUntil }
 */

async function migratePowerupSchema() {
  try {
    logger.info('Starting power-up schema migration...');
    
    const users = await User.find({ 'powerups.0': { $exists: true } });
    
    logger.info(`Found ${users.length} users with power-ups to migrate`);
    
    let migratedCount = 0;
    let errorCount = 0;
    
    for (const user of users) {
      try {
        const oldPowerups = user.powerups;
        const newPowerups = [];
        
        for (const powerup of oldPowerups) {
          // Skip if already in new format
          if (powerup.type && !powerup.powerupId) {
            newPowerups.push(powerup);
            continue;
          }
          
          // Convert old format to new format
          if (powerup.powerupId) {
            // Map powerupId to type (you may need to adjust this based on your Powerup model)
            const powerupDoc = await mongoose.model('Powerup').findById(powerup.powerupId);
            
            if (powerupDoc) {
              newPowerups.push({
                type: powerupDoc.name,
                quantity: powerup.quantity || 0,
                lastUsedAt: powerup.purchasedAt,
                cooldownUntil: null
              });
            }
          }
        }
        
        user.powerups = newPowerups;
        await user.save();
        
        migratedCount++;
        
        if (migratedCount % 100 === 0) {
          logger.info(`Migrated ${migratedCount} users...`);
        }
      } catch (error) {
        logger.error(`Error migrating user ${user._id}:`, error);
        errorCount++;
      }
    }
    
    logger.info(`Migration complete: ${migratedCount} users migrated, ${errorCount} errors`);
    
    return {
      success: true,
      migratedCount,
      errorCount
    };
  } catch (error) {
    logger.error('Migration failed:', error);
    throw error;
  }
}

module.exports = {
  up: migratePowerupSchema,
  down: async () => {
    logger.warn('Rollback not implemented for power-up schema migration');
  }
};
