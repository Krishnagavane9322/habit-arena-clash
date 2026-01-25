const redisClient = require('../config/redis');
const logger = require('../config/logger');

class CacheService {
  constructor() {
    this.defaultTTL = 300; // 5 minutes
    this.redis = null;
  }

  async initialize() {
    this.redis = redisClient.getClient();
  }

  // Generic cache get
  async get(key) {
    try {
      const data = await this.redis.get(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      logger.error(`Cache get error for key ${key}:`, error);
      return null;
    }
  }

  // Generic cache set
  async set(key, value, ttl = this.defaultTTL) {
    try {
      await this.redis.setex(key, ttl, JSON.stringify(value));
      return true;
    } catch (error) {
      logger.error(`Cache set error for key ${key}:`, error);
      return false;
    }
  }

  // Delete cache key
  async del(key) {
    try {
      await this.redis.del(key);
      return true;
    } catch (error) {
      logger.error(`Cache delete error for key ${key}:`, error);
      return false;
    }
  }

  // Delete multiple keys by pattern
  async delPattern(pattern) {
    try {
      const keys = await this.redis.keys(pattern);
      if (keys.length > 0) {
        await this.redis.del(...keys);
      }
      return true;
    } catch (error) {
      logger.error(`Cache delete pattern error for ${pattern}:`, error);
      return false;
    }
  }

  // Leaderboard caching
  async getLeaderboard(type, timeframe = 'all-time') {
    const key = `leaderboard:${type}:${timeframe}`;
    return await this.get(key);
  }

  async setLeaderboard(type, timeframe, data) {
    const key = `leaderboard:${type}:${timeframe}`;
    return await this.set(key, data, 600); // 10 minutes TTL
  }

  async invalidateLeaderboards() {
    return await this.delPattern('leaderboard:*');
  }

  // Problem list caching
  async getProblemList(filters) {
    const key = `problems:${JSON.stringify(filters)}`;
    return await this.get(key);
  }

  async setProblemList(filters, data) {
    const key = `problems:${JSON.stringify(filters)}`;
    return await this.set(key, data, 300); // 5 minutes TTL
  }

  async invalidateProblems() {
    return await this.delPattern('problems:*');
  }

  // Daily challenge caching
  async getDailyChallenge() {
    return await this.get('daily_challenge');
  }

  async setDailyChallenge(data) {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    const ttl = Math.floor((tomorrow - now) / 1000);
    return await this.set('daily_challenge', data, ttl);
  }

  // User stats caching
  async getUserStats(userId) {
    const key = `user:${userId}:stats`;
    return await this.get(key);
  }

  async setUserStats(userId, data) {
    const key = `user:${userId}:stats`;
    return await this.set(key, data, 180); // 3 minutes TTL
  }

  async invalidateUserStats(userId) {
    return await this.del(`user:${userId}:stats`);
  }

  // Battle caching
  async getBattle(battleId) {
    const key = `battle:${battleId}`;
    return await this.get(key);
  }

  async setBattle(battleId, data) {
    const key = `battle:${battleId}`;
    return await this.set(key, data, 60); // 1 minute TTL (battles change frequently)
  }

  async invalidateBattle(battleId) {
    return await this.del(`battle:${battleId}`);
  }

  // Rate limiting helper
  async incrementRateLimit(key, ttl = 60) {
    try {
      const current = await this.redis.incr(key);
      if (current === 1) {
        await this.redis.expire(key, ttl);
      }
      return current;
    } catch (error) {
      logger.error(`Rate limit increment error for ${key}:`, error);
      return 0;
    }
  }

  async getRateLimit(key) {
    try {
      const value = await this.redis.get(key);
      return parseInt(value) || 0;
    } catch (error) {
      logger.error(`Rate limit get error for ${key}:`, error);
      return 0;
    }
  }

  // Health check
  async healthCheck() {
    try {
      await this.redis.ping();
      return true;
    } catch (error) {
      logger.error('Cache health check failed:', error);
      return false;
    }
  }
}

const cacheService = new CacheService();

module.exports = cacheService;
