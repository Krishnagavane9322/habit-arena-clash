const mongoose = require('mongoose');
const User = require('../../src/models/User');

// Mock cacheService before requiring the controller
jest.mock('../../src/services/cacheService', () => ({
  getLeaderboard: jest.fn().mockResolvedValue(null),
  setLeaderboard: jest.fn().mockResolvedValue(true),
}));

const leaderboardController = require('../../src/controllers/leaderboardController');
const cacheService = require('../../src/services/cacheService');

describe('Leaderboard Controller', () => {
  beforeEach(async () => {
    await User.deleteMany({});
    jest.clearAllMocks();
  });

  describe('getLeaderboard', () => {
    it('should return leaderboard with correct problemsSolved count', async () => {
      // Mock User.aggregate to return expected data
      // We mock the database response to test the controller logic
      const mockUsers = [
        {
          _id: new mongoose.Types.ObjectId(),
          username: 'user2',
          avatar: '',
          xp: 200,
          level: 1,
          problemsSolvedCount: 1, // Mocked aggregation result
          wins: 0,
          losses: 0,
          streak: {},
          statistics: {},
          dsaSolved: [] // Original field (might be missing in projection but present in mock if needed)
        },
        {
          _id: new mongoose.Types.ObjectId(),
          username: 'user1',
          avatar: '',
          xp: 100,
          level: 1,
          problemsSolvedCount: 2,
          wins: 0,
          losses: 0,
          streak: {},
          statistics: {},
          dsaSolved: []
        },
        {
          _id: new mongoose.Types.ObjectId(),
          username: 'user3',
          avatar: '',
          xp: 50,
          level: 1,
          problemsSolvedCount: 0,
          wins: 0,
          losses: 0,
          streak: {},
          statistics: {},
          dsaSolved: []
        }
      ];

      const aggregateSpy = jest.spyOn(User, 'aggregate').mockResolvedValue(mockUsers);

      const req = {
        query: { timeframe: 'all-time' }
      };

      const res = {
        json: jest.fn()
      };

      const next = jest.fn((err) => {
        console.error('Next called with error:', err);
      });

      await leaderboardController.getLeaderboard(req, res, next);

      expect(next).not.toHaveBeenCalled(); // Check if error occurred
      expect(aggregateSpy).toHaveBeenCalled();
      // Verify aggregation pipeline structure (basic check)
      const pipeline = aggregateSpy.mock.calls[0][0];
      expect(pipeline).toEqual(expect.arrayContaining([
          expect.objectContaining({ $sort: { xp: -1 } }),
          expect.objectContaining({ $limit: 100 })
      ]));

      expect(cacheService.getLeaderboard).toHaveBeenCalledWith('global', 'all-time');

      // Verify aggregation pipeline has the optimization
      const projection = pipeline.find(stage => stage.$project);
      expect(projection).toBeDefined();
      expect(projection.$project.problemsSolvedCount).toEqual({
        $size: { $ifNull: ["$dsaSolved", []] }
      });
    });

    it('should filter by timeframe correctly', async () => {
        const aggregateSpy = jest.spyOn(User, 'aggregate').mockResolvedValue([]);

        const req = {
            query: { timeframe: 'monthly' }
        };

        const res = {
            json: jest.fn()
        };

        const next = jest.fn();

        await leaderboardController.getLeaderboard(req, res, next);

        expect(aggregateSpy).toHaveBeenCalled();
        const pipeline = aggregateSpy.mock.calls[0][0];

        // Check if $match stage exists and has updatedAt
        const matchStage = pipeline.find(stage => stage.$match);
        expect(matchStage).toBeDefined();
        expect(matchStage.$match.updatedAt).toBeDefined();
        expect(matchStage.$match.updatedAt.$gte).toBeDefined();
    });
  });
});
