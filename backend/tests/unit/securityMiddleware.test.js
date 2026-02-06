const { mongoSanitization } = require('../../src/middleware/security');

describe('Security Middleware - NoSQL Injection Prevention', () => {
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
    req.body = {
      username: { $ne: 'admin' },
      password: 'password123'
    };

    mongoSanitization(req, res, next);

    expect(req.body.username).toEqual({}); // $ne should be removed
    expect(req.body.password).toBe('password123');
    expect(next).toHaveBeenCalled();
  });

  it('should sanitize req.params', () => {
    req.params = {
      id: { $gt: '0' }
    };

    mongoSanitization(req, res, next);

    expect(req.params.id).toEqual({});
    expect(next).toHaveBeenCalled();
  });

  it('should sanitize req.query', () => {
    req.query = {
      difficulty: { $ne: 'easy' },
      category: 'arrays'
    };

    mongoSanitization(req, res, next);

    // This is expected to FAIL currently because req.query is NOT sanitized
    expect(req.query.difficulty).toEqual({});
    expect(req.query.category).toBe('arrays');
    expect(next).toHaveBeenCalled();
  });
});
