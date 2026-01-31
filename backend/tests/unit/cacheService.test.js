const cacheService = require('../../src/services/cacheService');

// Mock redis config
const mockRedisData = new Map();

jest.mock('../../src/config/redis', () => ({
  connect: jest.fn(),
  getClient: jest.fn(() => ({
    get: jest.fn(async (key) => mockRedisData.get(key)),
    set: jest.fn(async (key, val) => { mockRedisData.set(key, val); return 'OK'; }),
    setex: jest.fn(async (key, ttl, val) => { mockRedisData.set(key, val); return 'OK'; }),
    del: jest.fn(async (...keys) => {
        keys.forEach(k => mockRedisData.delete(k));
        return keys.length;
    }),
    keys: jest.fn(async (pattern) => {
        const regex = new RegExp('^' + pattern.replace('*', '.*') + '$');
        const keys = [];
        for (const k of mockRedisData.keys()) {
            if (regex.test(k)) keys.push(k);
        }
        return keys;
    }),
    incr: jest.fn(async () => 1),
    expire: jest.fn(),
    ping: jest.fn(() => 'PONG')
  })),
}));

describe('Cache Service', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    mockRedisData.clear();
    await cacheService.initialize();
  });
  
  describe('get and set', () => {
    it('should set and get a value', async () => {
      const key = 'test-key';
      const value = { data: 'test' };
      
      await cacheService.set(key, value);
      const result = await cacheService.get(key);
      
      expect(result).toEqual(value);
    });
    
    it('should return null for non-existent key', async () => {
      const result = await cacheService.get('non-existent');
      
      expect(result).toBeNull();
    });
  });
  
  describe('leaderboard caching', () => {
    it('should cache leaderboard data', async () => {
      const leaderboardData = [
        { rank: 1, username: 'user1', xp: 1000 },
        { rank: 2, username: 'user2', xp: 900 }
      ];
      
      await cacheService.setLeaderboard('global', 'all-time', leaderboardData);
      const result = await cacheService.getLeaderboard('global', 'all-time');
      
      expect(result).toEqual(leaderboardData);
    });
  });
  
  describe('invalidation', () => {
    it('should invalidate all leaderboards', async () => {
      await cacheService.setLeaderboard('global', 'all-time', []);
      await cacheService.setLeaderboard('dsa', 'weekly', []);
      
      await cacheService.invalidateLeaderboards();
      
      const result1 = await cacheService.getLeaderboard('global', 'all-time');
      const result2 = await cacheService.getLeaderboard('dsa', 'weekly');
      
      expect(result1).toBeNull();
      expect(result2).toBeNull();
    });
  });
});
