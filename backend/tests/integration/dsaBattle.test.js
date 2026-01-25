const request = require('supertest');
const app = require('../../src/server');
const Problem = require('../../src/models/Problem');
const DSABattleMatch = require('../../src/models/DSABattleMatch');

describe('DSA Battle API', () => {
  let authToken;
  let userId;
  let problemId;
  
  beforeEach(async () => {
    const user = await createTestUser({
      username: 'dsauser',
      email: 'dsa@test.com'
    });
    userId = user._id;
    authToken = generateAuthToken(userId);
    
    const problem = await Problem.create({
      title: 'Two Sum',
      description: 'Find two numbers that add up to target',
      difficulty: 'easy',
      category: 'Arrays',
      language: 'dsa',
      xpReward: 50,
      testCases: [
        { input: '[2,7,11,15]\n9', expectedOutput: '[0,1]', isHidden: false },
        { input: '[3,2,4]\n6', expectedOutput: '[1,2]', isHidden: true }
      ]
    });
    problemId = problem._id;
  });
  
  describe('POST /dsa-battles/create', () => {
    it('should create a DSA battle', async () => {
      const res = await request(app)
        .post('/dsa-battles/create')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Speed Coding Challenge',
          mode: '1v1',
          problemId: problemId.toString(),
          startTime: new Date(Date.now() + 3600000),
          endTime: new Date(Date.now() + 7200000)
        });
      
      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.battle.mode).toBe('1v1');
    });
  });
  
  describe('POST /dsa-battles/:id/join', () => {
    it('should allow user to join DSA battle', async () => {
      const battle = await DSABattleMatch.create({
        name: 'Test Battle',
        mode: 'group',
        problem: problemId,
        creator: userId,
        startTime: new Date(Date.now() + 3600000),
        endTime: new Date(Date.now() + 7200000),
        status: 'waiting',
        participants: [{ user: userId }]
      });
      
      const otherUser = await createTestUser({
        username: 'competitor',
        email: 'competitor@test.com'
      });
      const otherToken = generateAuthToken(otherUser._id);
      
      const res = await request(app)
        .post(`/dsa-battles/${battle._id}/join`)
        .set('Authorization', `Bearer ${otherToken}`);
      
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
});
