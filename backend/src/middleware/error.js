const httpStatus = require('http-status'); // Need to install http-status? I'll just use numbers or map if I don't want to install extra deps. Actually I'll just use numbers to keep it simple as I didn't add it to package.json.
// Wait, I should add http-status or just use numbers. I'll use numbers to be safe with current install list.

const config = require('../config/env');
const logger = require('../config/logger');

class ApiError extends Error {
  constructor(statusCode, message, isOperational = true, stack = '') {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

const errorConverter = (err, req, res, next) => {
  let error = err;
  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || 500; // default 500
    const message = error.message || 'Internal Server Error';
    error = new ApiError(statusCode, message, false, err.stack);
  }
  next(error);
};

const errorHandler = (err, req, res, next) => {
  let { statusCode, message } = err;
  if (config.env === 'production' && !err.isOperational) {
    statusCode = 500;
    message = 'Internal Server Error';
  }

  res.locals.errorMessage = err.message;

  const response = {
    code: statusCode,
    message,
    ...(config.env === 'development' && { stack: err.stack }),
  };

  if (config.env === 'development') {
    console.log('=== ERROR HANDLER ===');
    console.log('Status:', statusCode);
    console.log('Message:', message);
    console.log('Stack:', err.stack);
    logger.error(err);
  }

  res.status(statusCode).send(response);
};

module.exports = {
  ApiError,
  errorConverter,
  errorHandler,
};
