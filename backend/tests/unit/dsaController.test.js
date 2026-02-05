const dsaController = require('../../src/controllers/dsaController');
const Problem = require('../../src/models/Problem');
const User = require('../../src/models/User');
const cacheService = require('../../src/services/cacheService');

// Mock dependencies
jest.mock('../../src/models/Problem');
jest.mock('../../src/models/User');
jest.mock('../../src/services/cacheService', () => ({
  getProblemList: jest.fn(),
  setProblemList: jest.fn(),
}));

describe('DSA Controller - getProblems', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      query: {},
      user: { id: 'user123' }
    };
    res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  it('should return problems with isSolved flag and solvedBy count', async () => {
    // Mock Cache Miss
    cacheService.getProblemList.mockResolvedValue(null);

    // Mock User
    const mockUserQuery = {
      lean: jest.fn().mockResolvedValue({
        _id: 'user123',
        dsaSolved: [
          { problemId: 'prob1', solvedAt: new Date() }
        ]
      }),
      exec: jest.fn().mockResolvedValue({
         _id: 'user123',
         dsaSolved: [
            { problemId: 'prob1', solvedAt: new Date() }
         ]
      }),
      then: function(resolve) { resolve(this.exec()); }
    };

    // Fix: make then behave like a promise if awaited directly
    mockUserQuery.then = (resolve) => resolve({
        _id: 'user123',
        dsaSolved: [
            { problemId: 'prob1', solvedAt: new Date() }
        ]
    });

    User.findById.mockReturnValue({
        select: jest.fn().mockReturnValue(mockUserQuery)
    });

    // Mock Problem.aggregate (Target Optimization)
    // Returns objects with solvedCount
    const mockProblemsAggregate = [
        { _id: 'prob1', title: 'Problem 1', solvedCount: 10, submissions: 20 },
        { _id: 'prob2', title: 'Problem 2', solvedCount: 5, submissions: 10 }
    ];
    Problem.aggregate.mockResolvedValue(mockProblemsAggregate);

    // Mock Problem.find (Legacy/Current)
    // Returns objects with solvedBy array
    const mockProblemsFind = [
        { _id: 'prob1', title: 'Problem 1', solvedBy: new Array(10), submissions: 20 },
        { _id: 'prob2', title: 'Problem 2', solvedBy: new Array(5), submissions: 10 }
    ];
    Problem.find.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockProblemsFind)
    });

    // Create a promise that resolves when res.json is called
    // because catchAsync does not return the promise
    const resPromise = new Promise((resolve) => {
        res.json.mockImplementation((data) => {
            resolve(data);
        });
    });

    dsaController.getProblems(req, res, next);

    if (next.mock.calls.length > 0) {
      console.error('Next called with error:', next.mock.calls[0][0]);
    }

    // Wait for response
    const result = await resPromise;

    expect(res.json).toHaveBeenCalled();
    expect(result.success).toBe(true);
    expect(result.problems).toHaveLength(2);

    const p1 = result.problems.find(p => p._id === 'prob1');
    expect(p1.isSolved).toBe(true);
    expect(p1.solvedBy).toBe(10);

    const p2 = result.problems.find(p => p._id === 'prob2');
    expect(p2.isSolved).toBe(false);
    expect(p2.solvedBy).toBe(5);
  });
});
