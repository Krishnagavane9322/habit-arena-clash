const { mongoSanitization } = require('../../src/middleware/security');

describe('Security Middleware', () => {
  describe('mongoSanitization', () => {
    it('should sanitize req.query', () => {
      const req = {
        query: {
          username: { $ne: 'admin' },
          age: { $gt: 18 },
          valid: 'data'
        },
        body: {},
        params: {}
      };
      const res = {};
      const next = jest.fn();

      mongoSanitization(req, res, next);

      // Current implementation skips req.query, so this test expects to FAIL initially
      // After fix, these assertions should pass
      expect(req.query.username).toEqual({});
      expect(req.query.age).toEqual({});
      expect(req.query.valid).toBe('data');
      expect(next).toHaveBeenCalled();
    });

    it('should sanitize req.body', () => {
       const req = {
        body: {
          username: { $ne: 'admin' }
        },
        query: {},
        params: {}
      };
      const res = {};
      const next = jest.fn();

      mongoSanitization(req, res, next);

      expect(req.body.username).toEqual({});
      expect(next).toHaveBeenCalled();
    });
  });
});
