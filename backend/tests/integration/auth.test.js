const request = require('supertest');
const app = require('../../src/server');
const User = require('../../src/models/User');

describe('Auth API', () => {
  describe('POST /auth/register', () => {
    it('should register a new user', async () => {
      const res = await request(app)
        .post('/auth/register')
        .send({
          name: 'John Doe',
          username: 'johndoe',
          email: 'john@example.com',
          password: 'password123'
        });
      
      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.accessToken).toBeDefined();
      expect(res.body.user.email).toBe('john@example.com');
    });
    
    it('should not register with duplicate email', async () => {
      await User.create({
        name: 'Existing',
        username: 'existing',
        email: 'existing@example.com',
        password: 'password123'
      });
      
      const res = await request(app)
        .post('/auth/register')
        .send({
          name: 'New User',
          username: 'newuser',
          email: 'existing@example.com',
          password: 'password123'
        });
      
      expect(res.statusCode).toBe(400);
    });
  });
  
  describe('POST /auth/login', () => {
    beforeEach(async () => {
      await User.create({
        name: 'Test User',
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      });
    });
    
    it('should login with correct credentials', async () => {
      const res = await request(app)
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123'
        });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.accessToken).toBeDefined();
    });
    
    it('should not login with wrong password', async () => {
      const res = await request(app)
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword'
        });
      
      expect(res.statusCode).toBe(400);
    });
  });
  
  describe('GET /auth/me', () => {
    it('should return user data with valid token', async () => {
      const user = await createTestUser();
      const token = generateAuthToken(user._id);
      
      const res = await request(app)
        .get('/auth/me')
        .set('Authorization', `Bearer ${token}`);
      
      expect(res.statusCode).toBe(200);
      expect(res.body.user.email).toBe(user.email);
    });
    
    it('should return 401 without token', async () => {
      const res = await request(app).get('/auth/me');
      
      expect(res.statusCode).toBe(401);
    });
  });
});
