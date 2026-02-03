const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const hpp = require('hpp');
const helmet = require('helmet');
const csurf = require('csurf');
const cookieParser = require('cookie-parser');

// Global API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Increased from 100 to 1000 for production
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Strict login rate limiter
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 login attempts
  message: 'Too many login attempts, please try again after 15 minutes.',
  skipSuccessfulRequests: true, // Don't count successful logins
  standardHeaders: true,
  legacyHeaders: false,
});

// Code submission rate limiter (prevent spam)
const submissionLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 submissions per minute
  message: 'Too many code submissions, please slow down.',
  standardHeaders: true,
  legacyHeaders: false,
});

// CSRF protection configuration (double-submit cookie pattern)
const csrfProtection = csurf({
  cookie: {
    key: '_csrf',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
    maxAge: 3600 // 1 hour
  }
});

// CSRF token generator endpoint middleware
const csrfTokenGenerator = (req, res) => {
  res.json({ csrfToken: req.csrfToken() });
};

// Helmet configuration for security headers
const helmetConfig = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'", 'https://accounts.google.com'],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'", 'https://www.googleapis.com', 'https://oauth2.googleapis.com'],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'self'", 'https://accounts.google.com'], // Allow Google OAuth frames
    },
  },
  crossOriginEmbedderPolicy: false,
  crossOriginOpenerPolicy: false, // Disable to fully resolve window.closed and OAuth popup blockage
  hsts: {
    maxAge: 31536000, 
    includeSubDomains: true,
    preload: true
  },
  noSniff: true,
  xssFilter: true,
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
});

// NoSQL injection sanitization (Express 5 compatible custom middleware)
const mongoSanitization = (req, res, next) => {
  const sanitize = (obj) => {
    if (obj && typeof obj === 'object') {
      Object.keys(obj).forEach(key => {
        if (/^\$/.test(key) || key.includes('.')) {
          console.warn(`Sanitized NoSQL injection attempt: ${key}`);
          delete obj[key];
        } else if (typeof obj[key] === 'object') {
          sanitize(obj[key]);
        }
      });
    }
    return obj;
  };

  if (req.body) req.body = sanitize(req.body);
  if (req.params) req.params = sanitize(req.params);
  // Sanitize req.query to prevent NoSQL injection
  // Note: In Express 5, req.query might be read-only, but we are on Express 4.
  // If upgraded to Express 5, we should use a sanitized copy instead of mutation.
  if (req.query) req.query = sanitize(req.query);
  
  next();
};

// XSS protection - Now handled by sanitization middleware
const xssProtection = (req, res, next) => next(); // Kept for backwards compatibility 

// HTTP Parameter Pollution protection
const hppProtection = hpp({
  whitelist: ['difficulty', 'category', 'language', 'tags'] // Allow arrays for these params
});

module.exports = {
  apiLimiter,
  loginLimiter,
  submissionLimiter,
  csrfProtection,
  csrfTokenGenerator,
  helmetConfig,
  mongoSanitization,
  xssProtection,
  hppProtection,
  cookieParser
};
