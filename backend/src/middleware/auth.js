const jwt = require('jsonwebtoken');
const config = require('../config/env');
const { ApiError } = require('./error');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      throw new ApiError(401, 'Not authorized, no token');
    }

    console.log('[Auth Middleware] Verifying token:', token.substring(0, 10) + '...');
    console.log('[Auth Middleware] Using secret (first 4):', config.jwt.secret ? config.jwt.secret.substring(0, 4) : 'undefined');

    const decoded = jwt.verify(token, config.jwt.secret);
    console.log('[Auth Middleware] Token decoded successfully, user ID:', decoded.id);
    const user = await User.findById(decoded.id);

    if (!user) {
      throw new ApiError(401, 'User not found');
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('[Auth Middleware] Verification failed:', error.name, error.message);
    // Handle JWT-specific errors
    if (error.name === 'TokenExpiredError') {
      next(new ApiError(401, 'Token expired, please login again'));
    } else if (error.name === 'JsonWebTokenError') {
      next(new ApiError(401, 'Invalid token: ' + error.message));
    } else {
      next(new ApiError(401, 'Not authorized, token failed'));
    }
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return next();
    }

    const decoded = jwt.verify(token, config.jwt.secret);
    const user = await User.findById(decoded.id);

    if (user) {
      req.user = user;
    }
    next();
  } catch (error) {
    // If token is invalid, just proceed as guest
    console.log('[Auth Middleware] Optional verification failed, proceeding as guest');
    next();
  }
};

module.exports = { auth, optionalAuth };
