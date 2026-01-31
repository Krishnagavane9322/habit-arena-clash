const { mongoSanitization } = require('../../src/middleware/security');

describe('Security Middleware', () => {
  describe('mongoSanitization', () => {
    let req, res, next;

    beforeEach(() => {
      req = {
        body: {},
        params: {},
        query: {}
      };
      res = {};
      next = jest.fn();
    });

    it('should sanitize req.body', () => {
      req.body = { '$gt': 1, 'safe': 'val' };
      mongoSanitization(req, res, next);
      expect(req.body).toEqual({ 'safe': 'val' });
      expect(next).toHaveBeenCalled();
    });

    it('should sanitize nested objects in req.body', () => {
      req.body = { 'user': { '$ne': 'admin' }, 'data': 'ok' };
      mongoSanitization(req, res, next);
      expect(req.body).toEqual({ 'user': {}, 'data': 'ok' });
    });

    it('should sanitize req.query', () => {
      req.query = { 'difficulty': { '$ne': 'hard' } };
      mongoSanitization(req, res, next);
      // We expect it to be sanitized, but currently it is NOT
      expect(req.query).toEqual({ 'difficulty': {} });
    });
  });
});
