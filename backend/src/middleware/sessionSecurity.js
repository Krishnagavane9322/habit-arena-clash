const crypto = require('crypto');
const { ApiError } = require('./error');
const RefreshToken = require('../models/RefreshToken');
const logger = require('../config/logger');

// Generate device fingerprint from request headers
const generateFingerprint = (req) => {
  const components = [
    req.headers['user-agent'] || '',
    req.headers['accept-language'] || '',
    req.headers['accept-encoding'] || '',
    req.headers['accept'] || ''
  ];
  
  const fingerprintString = components.join('|');
  return crypto.createHash('sha256').update(fingerprintString).digest('hex');
};

// Get client IP address (handles proxies)
const getClientIP = (req) => {
  return req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
         req.headers['x-real-ip'] ||
         req.connection?.remoteAddress ||
         req.socket?.remoteAddress ||
         req.ip ||
         'unknown';
};

// Check if IP addresses are from same subnet (allows for dynamic IPs)
const isSameSubnet = (ip1, ip2) => {
  if (ip1 === ip2) return true;
  
  // For IPv4, check if first 3 octets match
  const octets1 = ip1.split('.');
  const octets2 = ip2.split('.');
  
  if (octets1.length === 4 && octets2.length === 4) {
    return octets1[0] === octets2[0] &&
           octets1[1] === octets2[1] &&
           octets1[2] === octets2[2];
  }
  
  // For IPv6 or other formats, require exact match
  return false;
};

// Middleware to add fingerprint and IP to request
const captureDeviceInfo = (req, res, next) => {
  req.deviceFingerprint = generateFingerprint(req);
  req.clientIP = getClientIP(req);
  next();
};

// Middleware to validate session security on token refresh
const validateSessionSecurity = async (req, res, next) => {
  try {
    const refreshToken = req.body.refreshToken || req.cookies.refreshToken;
    
    if (!refreshToken) {
      return next();
    }
    
    // Find the refresh token in database
    const tokenDoc = await RefreshToken.findOne({ token: refreshToken });
    
    if (!tokenDoc) {
      return next();
    }
    
    const currentFingerprint = generateFingerprint(req);
    const currentIP = getClientIP(req);
    
    // Check device fingerprint
    if (tokenDoc.deviceFingerprint && tokenDoc.deviceFingerprint !== currentFingerprint) {
      logger.warn(`Device fingerprint mismatch for user ${tokenDoc.user}. Expected: ${tokenDoc.deviceFingerprint}, Got: ${currentFingerprint}`);
      
      // Revoke token
      tokenDoc.isRevoked = true;
      tokenDoc.revokedReason = 'Device fingerprint mismatch';
      await tokenDoc.save();
      
      throw new ApiError(401, 'Session security violation: Device mismatch detected. Please login again.');
    }
    
    // Check IP address (allow same subnet)
    if (tokenDoc.ipAddress && !isSameSubnet(tokenDoc.ipAddress, currentIP)) {
      logger.warn(`IP address change detected for user ${tokenDoc.user}. Original: ${tokenDoc.ipAddress}, Current: ${currentIP}`);
      
      // For significant IP changes, revoke token
      // This is configurable - you might want to just log it
      if (process.env.STRICT_IP_VALIDATION === 'true') {
        tokenDoc.isRevoked = true;
        tokenDoc.revokedReason = 'IP address change';
        await tokenDoc.save();
        
        throw new ApiError(401, 'Session security violation: Location change detected. Please login again.');
      } else {
        // Just log the warning but allow
        logger.info(`Allowing IP change for user ${tokenDoc.user} (strict validation disabled)`);
      }
    }
    
    // Update last seen info
    tokenDoc.lastSeenAt = new Date();
    tokenDoc.lastSeenIP = currentIP;
    await tokenDoc.save();
    
    next();
  } catch (error) {
    if (error instanceof ApiError) {
      next(error);
    } else {
      logger.error('Session security validation error:', error);
      next();
    }
  }
};

// Middleware to store device info on login
const storeDeviceInfo = async (req, res, next) => {
  // This is called after successful login
  // The device info is already captured by captureDeviceInfo
  req.deviceInfo = {
    fingerprint: req.deviceFingerprint,
    ip: req.clientIP,
    userAgent: req.headers['user-agent']
  };
  next();
};

module.exports = {
  generateFingerprint,
  getClientIP,
  isSameSubnet,
  captureDeviceInfo,
  validateSessionSecurity,
  storeDeviceInfo
};
