const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const redisClient = require('../src/config/redis');

let mongoServer;

// Setup before all tests
beforeAll(async () => {
  // Start in-memory MongoDB
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  
  await mongoose.connect(mongoUri);
  
  // Mock Redis for tests
  jest.mock('../src/config/redis', () => ({
    connect: jest.fn(),
    getClient: jest.fn(() => ({
      get: jest.fn(),
      set: jest.fn(),
      setex: jest.fn(),
      del: jest.fn(),
      keys: jest.fn(() => []),
      incr: jest.fn(() => 1),
      expire: jest.fn(),
      ping: jest.fn(() => 'PONG')
    })),
    getSubscriber: jest.fn(),
    getPublisher: jest.fn()
  }));
});

// Cleanup after all tests
afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

// Clear database between tests
afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany();
  }
});

// Global test utilities
global.createTestUser = async (userData = {}) => {
  const User = require('../src/models/User');
  return await User.create({
    name: 'Test User',
    username: 'testuser',
    email: 'test@example.com',
    password: 'password123',
    ...userData
  });
};

global.generateAuthToken = (userId) => {
  const jwt = require('jsonwebtoken');
  return jwt.sign({ id: userId }, process.env.JWT_SECRET || 'test-secret', {
    expiresIn: '1h'
  });
};
