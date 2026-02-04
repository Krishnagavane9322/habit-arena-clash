const dsaController = require('../../src/controllers/dsaController');
const Problem = require('../../src/models/Problem');
const User = require('../../src/models/User');
const cacheService = require('../../src/services/cacheService');

// Mock dependencies
jest.mock('../../src/models/Problem');
jest.mock('../../src/models/User');
jest.mock('../../src/services/cacheService');

describe('DSA Controller - getProblems', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      query: {},
      user: { id: 'user123' }
    };
    res = {
      json: jest.fn()
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  it('should return problems with correct isSolved status and optimized counts', async () => {
    // Mock Data
    const mockProblems = [
      {
        _id: 'prob1',
        solvedBy: ['user123', 'other'],
        submissions: 2,
        title: 'Problem 1'
      },
      {
        _id: 'prob2',
        solvedBy: ['other'],
        submissions: 1,
        title: 'Problem 2'
      }
    ];

    const mockUser = {
      _id: 'user123',
      dsaSolved: [
        { problemId: 'prob1', solvedAt: new Date() }
      ]
    };

    // Setup Mocks
    cacheService.getProblemList.mockResolvedValue(null);
    cacheService.setProblemList.mockResolvedValue();

    // Mock Chain for Problem.find().select().sort().lean()
    const mockLean = jest.fn().mockResolvedValue(mockProblems);
    const mockSort = jest.fn().mockReturnValue({ lean: mockLean });
    const mockSelect = jest.fn().mockReturnValue({ sort: mockSort });
    Problem.find.mockReturnValue({ select: mockSelect });

    // Mock Chain for User.findById().select().lean().exec()
    const mockExec = jest.fn().mockResolvedValue(mockUser);
    const mockLeanUser = jest.fn().mockReturnValue({ exec: mockExec });
    const mockUserSelect = jest.fn().mockReturnValue({ lean: mockLeanUser });
    User.findById.mockReturnValue({ select: mockUserSelect });

    // Execute Controller
    // Since getProblems is wrapped in catchAsync, it returns a Promise<void> (technically undefined but async execution)
    // We await the execution. catchAsync usually doesn't return the promise, but we can verify side effects.
    // To ensure we wait for async operations, we can wait a tick or rely on the fact that our mocks are resolved immediately.
    // Or, better, catchAsync implementation in this repo might be different.
    // Usually catchAsync = fn => (req, res, next) => { Promise.resolve(fn(req, res, next)).catch(next); }
    // So we can await the result of the call if we can access the inner promise.
    // But we can't.
    // However, since we mock resolved values, the promises microtask queue will be processed.

    await dsaController.getProblems(req, res, next);

    // We might need to wait for promises to settle if the controller is truly async.
    // Using `await new Promise(process.nextTick)` usually helps.
    await new Promise(resolve => process.nextTick(resolve));

    // Verify
    expect(res.json).toHaveBeenCalled();
    const responseData = res.json.mock.calls[0][0];

    expect(responseData.success).toBe(true);
    expect(responseData.problems).toHaveLength(2);

    // Check Problem 1
    const p1 = responseData.problems.find(p => p._id === 'prob1');
    expect(p1.isSolved).toBe(true);
    expect(p1.solvedBy).toBe(2); // Length of array

    // Check Problem 2
    const p2 = responseData.problems.find(p => p._id === 'prob2');
    expect(p2.isSolved).toBe(false);
    expect(p2.solvedBy).toBe(1); // Length of array

    // Verify Interactions
    expect(cacheService.getProblemList).toHaveBeenCalled();
    expect(User.findById).toHaveBeenCalledWith('user123');
    expect(Problem.find).toHaveBeenCalled();
  });
});
