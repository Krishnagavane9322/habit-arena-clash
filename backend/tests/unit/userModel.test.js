const User = require('../../src/models/User');

describe('User Model', () => {
  describe('Password hashing', () => {
    it('should hash password before saving', async () => {
      const user = await User.create({
        name: 'Test User',
        username: 'testuser',
        email: 'test@example.com',
        password: 'plaintext'
      });
      
      expect(user.password).not.toBe('plaintext');
      expect(user.password.length).toBeGreaterThan(20);
    });
    
    it('should verify password correctly', async () => {
      const user = await User.create({
        name: 'Test User',
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      });
      
      const isMatch = await user.isPasswordMatch('password123');
      expect(isMatch).toBe(true);
      
      const isNotMatch = await user.isPasswordMatch('wrongpassword');
      expect(isNotMatch).toBe(false);
    });
  });
  
  describe('Level calculation', () => {
    it('should calculate level based on XP', async () => {
      const user = await User.create({
        name: 'Test User',
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
        xp: 2500
      });
      
      expect(user.level).toBe(3); // 2500 / 1000 + 1 = 3
    });
    
    it('should update level when XP changes', async () => {
      const user = await User.create({
        name: 'Test User',
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
        xp: 500
      });
      
      expect(user.level).toBe(1);
      
      user.xp = 1500;
      await user.save();
      
      expect(user.level).toBe(2);
    });
  });
  
  describe('toJSON', () => {
    it('should exclude sensitive fields', async () => {
      const user = await User.create({
        name: 'Test User',
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      });
      
      const json = user.toJSON();
      
      expect(json.password).toBeUndefined();
      expect(json.resetPasswordToken).toBeUndefined();
    });
  });
});
