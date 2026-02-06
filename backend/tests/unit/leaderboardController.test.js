const mongoose = require('mongoose');
const User = require('../../src/models/User');
const cacheService = require('../../src/services/cacheService');

// Mock catchAsync to simply execute the function
jest.mock('../../src/utils/catchAsync', () => (fn) => (req, res, next) => {
  return Promise.resolve(fn(req, res, next)).catch(next);
});

// Mock cacheService
jest.mock('../../src/services/cacheService', () => ({
  getLeaderboard: jest.fn(),
  setLeaderboard: jest.fn(),
  getGlobalLeaderboard: jest.fn(),
  getDSALeaderboard: jest.fn(),
  getHabitLeaderboard: jest.fn()
}));

// Import controller AFTER mocking catchAsync
const leaderboardController = require('../../src/controllers/leaderboardController');

describe('leaderboardController', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      query: {},
      user: { id: new mongoose.Types.ObjectId() }
    };
    res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis()
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  describe('getLeaderboard', () => {
    it('should return leaderboard with correct problemsSolved count', async () => {
      // Setup: Create users with dsaSolved
      const user1 = await User.create({
        name: 'User One',
        username: 'userone',
        email: 'user1@example.com',
        password: 'password123',
        xp: 1000,
        dsaSolved: [
          { problemId: 'p1', solvedAt: new Date() },
          { problemId: 'p2', solvedAt: new Date() }
        ]
      });

      const user2 = await User.create({
        name: 'User Two',
        username: 'usertwo',
        email: 'user2@example.com',
        password: 'password123',
        xp: 2000,
        dsaSolved: [
          { problemId: 'p1', solvedAt: new Date() }
        ]
      });

      // Mock cache miss
      cacheService.getLeaderboard.mockResolvedValue(null);

      // Execute
      await leaderboardController.getLeaderboard(req, res, next);

      // Verify
      expect(cacheService.getLeaderboard).toHaveBeenCalledWith('global', 'all-time');
      expect(res.json).toHaveBeenCalled();

      const responseData = res.json.mock.calls[0][0];
      expect(responseData.cached).toBe(false);
      expect(responseData.leaderboard).toHaveLength(2);

      // Check order (sorted by XP desc)
      expect(responseData.leaderboard[0].username).toBe('usertwo');
      expect(responseData.leaderboard[1].username).toBe('userone');

      // Check problemsSolved count
      expect(responseData.leaderboard[0].problemsSolved).toBe(1);
      expect(responseData.leaderboard[1].problemsSolved).toBe(2);
    });

    it('should handle users with no dsaSolved array', async () => {
         const user3 = await User.create({
            name: 'User Three',
            username: 'userthree',
            email: 'user3@example.com',
            password: 'password123',
            xp: 500,
            // dsaSolved undefined
          });

          cacheService.getLeaderboard.mockResolvedValue(null);

          await leaderboardController.getLeaderboard(req, res, next);

          const responseData = res.json.mock.calls[0][0];
          expect(responseData.leaderboard).toHaveLength(1);
          expect(responseData.leaderboard[0].username).toBe('userthree');
          expect(responseData.leaderboard[0].problemsSolved).toBe(0);
    });
  });
});
