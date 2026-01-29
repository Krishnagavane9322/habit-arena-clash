const cacheService = require('../../src/services/cacheService');

jest.mock('../../src/models/User', () => ({
  find: jest.fn(),
  aggregate: jest.fn()
}));

jest.mock('../../src/services/cacheService');

const leaderboardController = require('../../src/controllers/leaderboardController');
const User = require('../../src/models/User'); // This will be the mock

describe('Leaderboard Controller', () => {
  let req, res, next;

  beforeEach(() => {
    req = { query: {} };
    res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  describe('getLeaderboard', () => {
    it('should return leaderboard from DB when cache is empty', async () => {
      // Mock Cache miss
      cacheService.getLeaderboard.mockResolvedValue(null);

      // Mock Users
      const mockUsers = [
        {
          _id: 'user1',
          username: 'alpha',
          xp: 1000,
          dsaSolvedCount: 3, // Mocking aggregate result
          statistics: { battlesWon: 5 }
        }
      ];

      // Mock User.aggregate
      User.aggregate.mockResolvedValue(mockUsers);

      cacheService.setLeaderboard.mockResolvedValue(true);

      await leaderboardController.getLeaderboard(req, res, next);

      expect(cacheService.getLeaderboard).toHaveBeenCalled();
      expect(User.aggregate).toHaveBeenCalled();
      expect(User.find).not.toHaveBeenCalled();
    });
  });
});
