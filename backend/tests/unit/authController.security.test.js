
const mongoose = require('mongoose');

// Set necessary environment variables before importing anything that uses them
process.env.MONGO_URI = 'mongodb://localhost:27017/test';
process.env.JWT_SECRET = 'test-secret';
process.env.GOOGLE_CLIENT_ID = 'test-google-client-id';
process.env.NODE_ENV = 'development';

// Mock dependencies
jest.mock('../../src/models/User');
jest.mock('../../src/services/emailService');
jest.mock('../../src/models/RefreshToken');
// Mock catchAsync to return the promise so we can await it in tests
jest.mock('../../src/utils/catchAsync', () => (fn) => (req, res, next) => {
  return Promise.resolve(fn(req, res, next)).catch((err) => next(err));
});

const User = require('../../src/models/User');
const emailService = require('../../src/services/emailService');
const authController = require('../../src/controllers/authController');

describe('Auth Controller Security', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      body: {
        email: 'test@example.com'
      },
      headers: {}
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      cookie: jest.fn(),
      clearCookie: jest.fn()
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  describe('forgotPassword', () => {
    it('should fail securely when email service fails (fix verification)', async () => {
      // Mock User.findOne to return a user
      const mockUser = {
        email: 'test@example.com',
        save: jest.fn().mockResolvedValue(true),
        resetPasswordToken: undefined,
        resetPasswordExpire: undefined
      };
      User.findOne.mockResolvedValue(mockUser);

      // Mock emailService to throw an error with stack trace
      const error = new Error('SMTP Connection Failed');
      error.stack = 'Error: SMTP Connection Failed\n    at Object.sendResetPasswordEmail (emailService.js:20:15)';
      emailService.sendResetPasswordEmail.mockRejectedValue(error);

      // Call the controller
      await authController.forgotPassword(req, res, next);

      // Assertions to verify the fix
      expect(User.findOne).toHaveBeenCalledWith({ email: 'test@example.com' });

      // Ensure the insecure response is NOT sent
      expect(res.status).not.toHaveBeenCalled();
      expect(res.json).not.toHaveBeenCalled();

      // Ensure error is passed to next() middleware (centralized handling)
      expect(next).toHaveBeenCalledTimes(1);
      const errorPassedToNext = next.mock.calls[0][0];

      // Verify the error object
      expect(errorPassedToNext).toBeDefined();
      expect(errorPassedToNext.statusCode).toBe(500);
      expect(errorPassedToNext.message).toBe('Could not send reset email. Please try again later.');
    });
  });
});
