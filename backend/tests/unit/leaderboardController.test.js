const httpMocks = require('node-mocks-http');

// Mock catchAsync to just return the function so we can await it
jest.mock('../../src/utils/catchAsync', () => (fn) => fn);

const leaderboardController = require('../../src/controllers/leaderboardController');
const User = require('../../src/models/User');
const cacheService = require('../../src/services/cacheService');

// Mock User model
jest.mock('../../src/models/User');
// Mock cacheService
jest.mock('../../src/services/cacheService');

describe('Leaderboard Controller', () => {
  let req, res, next;

  beforeEach(() => {
    req = httpMocks.createRequest();
    res = httpMocks.createResponse();
    next = jest.fn();
    jest.clearAllMocks();
  });

  describe('getLeaderboard', () => {
    it('should return cached leaderboard if available', async () => {
      req.query = { timeframe: 'all-time' };
      const cachedData = [{ username: 'test', xp: 100 }];
      cacheService.getLeaderboard.mockResolvedValue(cachedData);

      await leaderboardController.getLeaderboard(req, res, next);

      expect(cacheService.getLeaderboard).toHaveBeenCalledWith('global', 'all-time');
      expect(res.statusCode).toBe(200);
      expect(res._getJSONData()).toEqual({ leaderboard: cachedData, cached: true });
      expect(User.aggregate).not.toHaveBeenCalled();
    });

    it('should fetch from DB using aggregation if not cached', async () => {
      req.query = { timeframe: 'all-time' };
      cacheService.getLeaderboard.mockResolvedValue(null);

      const mockUsers = [
        {
          _id: 'user1',
          username: 'user1',
          xp: 100,
          problemsSolved: 5,
          wins: 10,
          losses: 2,
          level: 1,
          avatar: 'avatar.png'
          // statistics and streak missing, should handle gracefully
        }
      ];

      User.aggregate.mockResolvedValue(mockUsers);

      await leaderboardController.getLeaderboard(req, res, next);

      expect(User.aggregate).toHaveBeenCalled();
      const pipeline = User.aggregate.mock.calls[0][0];

      // Check pipeline structure
      expect(pipeline[0]).toHaveProperty('$match'); // dateFilter
      expect(pipeline[1]).toEqual({ $sort: { xp: -1 } });
      expect(pipeline[2]).toEqual({ $limit: 100 });
      expect(pipeline[3]).toHaveProperty('$project');
      expect(pipeline[3].$project).toHaveProperty('problemsSolved');

      // Verify response
      expect(res.statusCode).toBe(200);
      const data = res._getJSONData();
      expect(data.cached).toBe(false);
      expect(data.leaderboard).toHaveLength(1);
      expect(data.leaderboard[0].problemsSolved).toBe(5);
      expect(data.leaderboard[0].battlesWon).toBe(10);

      // Verify caching
      expect(cacheService.setLeaderboard).toHaveBeenCalled();
    });
  });
});
