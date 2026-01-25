const mongoose = require('mongoose');

const transactionHelper = {
  // Execute function within a transaction
  async withTransaction(fn) {
    const session = await mongoose.startSession();
    session.startTransaction();
    
    try {
      const result = await fn(session);
      await session.commitTransaction();
      return result;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  },
  
  // Retry transaction on conflict
  async withRetry(fn, maxRetries = 3) {
    let lastError;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await this.withTransaction(fn);
      } catch (error) {
        lastError = error;
        
        // Check if it's a transient error that can be retried
        if (error.hasErrorLabel && error.hasErrorLabel('TransientTransactionError')) {
          if (attempt < maxRetries) {
            // Exponential backoff
            const delay = Math.pow(2, attempt) * 100;
            await new Promise(resolve => setTimeout(resolve, delay));
            continue;
          }
        }
        
        // Non-retryable error or max retries reached
        throw error;
      }
    }
    
    throw lastError;
  },
  
  // Update user XP with transaction
  async updateUserXP(userId, xpDelta, session) {
    const user = await mongoose.model('User').findById(userId).session(session);
    if (!user) {
      throw new Error('User not found');
    }
    
    user.xp += xpDelta;
    user.level = Math.floor(user.xp / 1000) + 1;
    await user.save({ session });
    
    return user;
  },
  
  // Update participant HP with transaction
  async updateParticipantHP(participantId, hpDelta, session) {
    const Participant = mongoose.model('Participant');
    const participant = await Participant.findById(participantId).session(session);
    
    if (!participant) {
      throw new Error('Participant not found');
    }
    
    participant.hp += hpDelta;
    
    if (participant.hp <= 0) {
      participant.isActive = false;
    }
    
    await participant.save({ session });
    
    return participant;
  },
  
  // Battle check-in with transaction (prevents race conditions)
  async battleCheckIn(participantId, xpAmount, session) {
    const Participant = mongoose.model('Participant');
    const User = mongoose.model('User');
    
    const participant = await Participant.findById(participantId).session(session);
    if (!participant) {
      throw new Error('Participant not found');
    }
    
    // Update participant XP
    participant.xp += xpAmount;
    await participant.save({ session });
    
    // Update user XP
    const user = await User.findById(participant.user).session(session);
    if (user) {
      user.xp += xpAmount;
      user.level = Math.floor(user.xp / 1000) + 1;
      await user.save({ session });
    }
    
    return { participant, user };
  }
};

module.exports = transactionHelper;
