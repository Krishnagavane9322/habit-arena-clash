const plagiarismService = require('../../src/services/plagiarismService');
const Submission = require('../../src/models/Submission');

describe('Plagiarism Service', () => {
  let userId1, userId2, problemId;
  
  beforeEach(async () => {
    const user1 = await createTestUser({ username: 'user1', email: 'user1@test.com' });
    const user2 = await createTestUser({ username: 'user2', email: 'user2@test.com' });
    userId1 = user1._id;
    userId2 = user2._id;
    
    const Problem = require('../../src/models/Problem');
    const problem = await Problem.create({
      title: 'Test Problem',
      description: 'Test',
      difficulty: 'easy',
      category: 'Arrays',
      language: 'dsa',
      testCases: []
    });
    problemId = problem._id;
  });
  
  describe('checkCrossUserPlagiarism', () => {
    it('should detect identical code', async () => {
      const code = 'function solution(arr) { return arr.sort(); }';
      
      await Submission.create({
        user: userId2,
        problem: problemId,
        code,
        language: 'javascript',
        status: 'accepted',
        totalTests: 1,
        passedTests: 1
      });
      
      const result = await plagiarismService.checkCrossUserPlagiarism(
        userId1,
        problemId,
        code
      );
      
      expect(result.isPlagiarized).toBe(true);
      expect(result.highestSimilarity).toBe(100);
    });
    
    it('should not flag different code', async () => {
      const code1 = 'function solution(arr) { return arr.sort(); }';
      const code2 = 'function solve(array) { return array.filter(x => x > 0); }';
      
      await Submission.create({
        user: userId2,
        problem: problemId,
        code: code1,
        language: 'javascript',
        status: 'accepted',
        totalTests: 1,
        passedTests: 1
      });
      
      const result = await plagiarismService.checkCrossUserPlagiarism(
        userId1,
        problemId,
        code2
      );
      
      expect(result.isPlagiarized).toBe(false);
    });
  });
  
  describe('calculateSimilarity', () => {
    it('should calculate similarity correctly', () => {
      const code1 = 'function test() { return 1; }';
      const code2 = 'function test() { return 2; }';
      
      const similarity = plagiarismService.calculateSimilarity(code1, code2);
      
      expect(similarity).toBeGreaterThan(80);
      expect(similarity).toBeLessThan(100);
    });
  });
});
