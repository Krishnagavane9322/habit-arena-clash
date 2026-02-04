// backend/tests/unit/controllers/authController.test.js

process.env.MONGO_URI = 'mongodb://localhost:27017/test';
process.env.JWT_SECRET = 'test-secret';
process.env.GOOGLE_CLIENT_ID = 'test-client-id';

// Define mocks first
const mockUserFindOne = jest.fn();
const mockUserFindById = jest.fn();
const mockUserCreate = jest.fn();

jest.mock('../../../src/models/User', () => ({
  findOne: mockUserFindOne,
  findById: mockUserFindById,
  create: mockUserCreate,
}));

jest.mock('../../../src/models/RefreshToken', () => ({
  create: jest.fn(),
  findOne: jest.fn(),
  findOneAndUpdate: jest.fn(),
}));

jest.mock('../../../src/services/emailService', () => ({
  sendResetPasswordEmail: jest.fn(),
}));

jest.mock('google-auth-library', () => ({
    OAuth2Client: jest.fn().mockImplementation(() => ({
        verifyIdToken: jest.fn()
    }))
}));

const { forgotPassword } = require('../../../src/controllers/authController');
const User = require('../../../src/models/User');
const emailService = require('../../../src/services/emailService');

describe('Auth Controller - forgotPassword', () => {
    let req, res, next;

    beforeEach(() => {
        req = {
            body: {
                email: 'test@example.com'
            },
            headers: {
                origin: 'http://localhost:3000'
            }
        };
        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };
        next = jest.fn();
        jest.clearAllMocks();
    });

    it('should not leak stack trace when email service fails', async () => {
        // Mock User found
        const mockUserInstance = {
            email: 'test@example.com',
            save: jest.fn().mockResolvedValue(true)
        };
        User.findOne.mockResolvedValue(mockUserInstance);

        // Mock Email Service failure
        const error = new Error('SMTP Error');
        error.stack = 'Error: SMTP Error\n    at Object.<anonymous> (/app/src/services/emailService.js:1:1)';
        emailService.sendResetPasswordEmail.mockRejectedValue(error);

        // Handle async nature of catchAsync
        let resolveJson;
        const jsonCalled = new Promise(resolve => { resolveJson = resolve; });

        res.json.mockImplementation((data) => {
            resolveJson(data);
        });

        // Trigger controller
        forgotPassword(req, res, next);

        // Wait for side effect
        const data = await jsonCalled;

        expect(res.status).toHaveBeenCalledWith(500);

        expect(data).toHaveProperty('success', false);
        expect(data).toHaveProperty('message', expect.stringContaining('Email Error'));

        // This is the security check
        // It SHOULD fail currently because stack IS present
        expect(data).not.toHaveProperty('stack');
    });
});
