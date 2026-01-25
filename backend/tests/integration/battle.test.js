const request = require('supertest');
const app = require('../../src/server');
const Battle = require('../../src/models/Battle');
const Participant = require('../../src/models/Participant');

describe('Battle API', () => {
  let authToken;
  let userId;
  
  beforeEach(async () => {
    const user = await createTestUser({
      username: 'battleuser',
      email: 'battle@test.com'
    });
    userId = user._id;
    authToken = generateAuthToken(userId);
  });
  
  describe('POST /battles/create', () => {
    it('should create a new battle', async () => {
      const res = await request(app)
        .post('/battles/create')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Morning Workout',
          category: 'fitness',
          startDate: new Date(Date.now() + 86400000),
          endDate: new Date(Date.now() + 7 * 86400000),
          registrationDeadline: new Date(Date.now() + 43200000)
        });
      
      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.battle.name).toBe('Morning Workout');
    });
  });
  
  describe('POST /battles/:id/join', () => {
    it('should allow user to join battle', async () => {
      const battle = await Battle.create({
        name: 'Test Battle',
        category: 'habit',
        creator: userId,
        startDate: new Date(Date.now() + 86400000),
        endDate: new Date(Date.now() + 7 * 86400000),
        registrationDeadline: new Date(Date.now() + 43200000),
        status: 'upcoming'
      });
      
      const otherUser = await createTestUser({
        username: 'otheruser',
        email: 'other@test.com'
      });
      const otherToken = generateAuthToken(otherUser._id);
      
      const res = await request(app)
        .post(`/battles/${battle._id}/join`)
        .set('Authorization', `Bearer ${otherToken}`);
      
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
  
  describe('POST /battles/:id/checkin', () => {
    it('should record check-in and award XP', async () => {
      const battle = await Battle.create({
        name: 'Test Battle',
        category: 'habit',
        creator: userId,
        startDate: new Date(Date.now() - 86400000),
        endDate: new Date(Date.now() + 7 * 86400000),
        status: 'active'
      });
      
      await Participant.create({
        user: userId,
        battle: battle._id,
        hp: 100,
        xp: 0
      });
      
      const res = await request(app)
        .post(`/battles/${battle._id}/checkin`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          note: 'Completed workout'
        });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.xpEarned).toBeGreaterThan(0);
    });
  });
});
