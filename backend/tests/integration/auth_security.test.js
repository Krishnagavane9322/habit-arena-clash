const request = require('supertest');

// Create mock functions for email service
const mockSendResetPasswordEmail = jest.fn();
const mockSendVerificationEmail = jest.fn();

// Mock the email service
jest.mock('../../src/services/emailService', () => ({
  sendResetPasswordEmail: mockSendResetPasswordEmail,
  sendVerificationEmail: mockSendVerificationEmail
}));

// Mock DB connection to prevent server.js from trying to connect to real DB
jest.mock('../../src/config/db', () => jest.fn().mockResolvedValue(true));

// Mock Redis
jest.mock('../../src/config/redis', () => ({
  connect: jest.fn(),
  getClient: jest.fn(() => ({
    get: jest.fn(),
    set: jest.fn(),
    quit: jest.fn(),
    on: jest.fn(),
  })),
  getSubscriber: jest.fn(),
  getPublisher: jest.fn(),
  disconnect: jest.fn()
}));

const app = require('../../src/server');
const User = require('../../src/models/User');

describe('Auth Security', () => {
  beforeEach(() => {
    // Reset mocks before each test
    mockSendResetPasswordEmail.mockReset();
    mockSendVerificationEmail.mockReset();
  });

  // Clean up server after tests
  afterAll((done) => {
    if (app && app.close) {
      app.close(done);
    } else {
      done();
    }
  });

  describe('POST /auth/forgot-password', () => {
    it('should NOT expose stack trace on email error', async () => {
      // 1. Create a user
      // Note: User.create uses mongoose. If setup.js ran, mongoose is connected to memory server.
      await User.create({
        name: 'Test User',
        username: 'testuser_sec',
        email: 'test_sec@example.com',
        password: 'password123'
      });

      // 2. Mock email service to fail
      mockSendResetPasswordEmail.mockRejectedValue(new Error('SMTP Connection Failed'));

      // 3. Make request
      const res = await request(app)
        .post('/auth/forgot-password')
        .send({
          email: 'test_sec@example.com'
        });

      // 4. Assert vulnerability fixed
      expect(res.statusCode).toBe(500);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Email could not be sent');

      // CRITICAL: Check for stack trace leakage
      // This is what we expect to PASS after we fix it
      expect(res.body.stack).toBeUndefined();
      console.log('Vulnerability Confirmation - Stack trace present:', !!res.body.stack);
    });
  });
});
