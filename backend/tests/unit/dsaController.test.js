const dsaController = require('../../src/controllers/dsaController');
const User = require('../../src/models/User');
const Problem = require('../../src/models/Problem');
const cacheService = require('../../src/services/cacheService');

// Mock dependencies
jest.mock('../../src/models/User');
jest.mock('../../src/models/Problem');
jest.mock('../../src/services/cacheService', () => ({
  getProblemList: jest.fn(),
  setProblemList: jest.fn(),
  getDailyChallenge: jest.fn(),
  setDailyChallenge: jest.fn(),
  invalidateProblems: jest.fn(),
  invalidateLeaderboards: jest.fn()
}));

// Mock logger to suppress errors in output
jest.mock('../../src/config/logger', () => ({
  error: jest.fn(),
  warn: jest.fn(),
  info: jest.fn()
}));

describe('DSA Controller', () => {
  let req, res, next;

  beforeEach(() => {
    jest.clearAllMocks();

    req = {
      user: { id: 'user123' },
      query: {},
      params: {},
      body: {}
    };

    res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis()
    };

    next = jest.fn();
  });

  describe('getProblems', () => {
    it('should return problems with correct isSolved status', async () => {
      // Mock Cache miss
      cacheService.getProblemList.mockResolvedValue(null);

      // Mock Problems
      const mockProblems = [
        { _id: 'p1', title: 'Problem 1', solvedBy: ['user123'], submissions: 10 },
        { _id: 'p2', title: 'Problem 2', solvedBy: ['other'], submissions: 5 },
        { _id: 'p3', title: 'Problem 3', solvedBy: [], submissions: 0 }
      ];

      const mockProblemChain = {
        select: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockProblems)
      };
      Problem.find.mockReturnValue(mockProblemChain);

      // Mock User
      const mockUser = {
        dsaSolved: [
          { problemId: 'p1', solvedAt: new Date() },
          // p2 is not solved by user
          // p3 is not solved by user
        ]
      };

      const mockUserChain = {
        select: jest.fn().mockResolvedValue(mockUser)
      };
      User.findById.mockReturnValue(mockUserChain);

      // Execute
      await dsaController.getProblems(req, res, next);

      // Wait for async operations to complete (since catchAsync doesn't return the promise)
      // In this mocked environment, the await above might actually be enough if catchAsync
      // is implemented as returning the promise of the handler, OR if we rely on microtasks.
      // But looking at catchAsync implementation:
      // const catchAsync = (fn) => (req, res, next) => { Promise.resolve(fn(req, res, next)).catch((err) => next(err)); };
      // It returns undefined.
      // So we need to wait a tick.
      await new Promise(resolve => setTimeout(resolve, 10));

      // Verify
      expect(res.json).toHaveBeenCalled();
      const response = res.json.mock.calls[0][0];

      expect(response.success).toBe(true);
      expect(response.problems).toHaveLength(3);

      // Check isSolved flags
      const p1 = response.problems.find(p => p._id === 'p1');
      const p2 = response.problems.find(p => p._id === 'p2');
      const p3 = response.problems.find(p => p._id === 'p3');

      expect(p1.isSolved).toBe(true);
      expect(p2.isSolved).toBe(false);
      expect(p3.isSolved).toBe(false);

      // Check solvedBy count conversion
      expect(p1.solvedBy).toBe(1);
      expect(p2.solvedBy).toBe(1);
      expect(p3.solvedBy).toBe(0);
    });

    it('should use cache if available', async () => {
        const cachedProblems = [
            { _id: 'p1', title: 'Problem 1', solvedBy: ['user123'], submissions: 10 }
        ];
        cacheService.getProblemList.mockResolvedValue(cachedProblems);

        const mockUser = {
            dsaSolved: [
              { problemId: 'p1', solvedAt: new Date() }
            ]
        };
        const mockUserChain = {
            select: jest.fn().mockResolvedValue(mockUser)
        };
        User.findById.mockReturnValue(mockUserChain);

        await dsaController.getProblems(req, res, next);
        await new Promise(resolve => setTimeout(resolve, 10));

        expect(Problem.find).not.toHaveBeenCalled();
        expect(res.json).toHaveBeenCalled();
    });
  });
});
