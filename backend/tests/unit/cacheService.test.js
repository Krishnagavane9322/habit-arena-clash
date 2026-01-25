const cacheService = require('../../src/services/cacheService');

describe('Cache Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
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
