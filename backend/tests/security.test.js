const express = require('express');
const request = require('supertest');
const { mongoSanitization } = require('../src/middleware/security');

describe('Security Middleware - NoSQL Injection', () => {
  let app;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use(mongoSanitization);

    app.get('/test-query', (req, res) => {
      res.json(req.query);
    });

    app.post('/test-body', (req, res) => {
      res.json(req.body);
    });
  });

  test('should sanitize req.body', async () => {
    const res = await request(app)
      .post('/test-body')
      .send({ username: { $ne: 'admin' } });

    expect(res.body).not.toHaveProperty('username.$ne');
    expect(res.body.username).toEqual({}); // Should be empty object after deletion of key
  });

  test('should sanitize req.query', async () => {
    const res = await request(app)
      .get('/test-query?username[$ne]=admin');

    // If sanitization works, the $ne key should be removed
    // In express, ?username[$ne]=admin parses to { username: { '$ne': 'admin' } }

    // We expect the middleware to remove the '$ne' key
    expect(res.body.username).toBeDefined();
    expect(res.body.username).not.toHaveProperty('$ne');
  });
});
