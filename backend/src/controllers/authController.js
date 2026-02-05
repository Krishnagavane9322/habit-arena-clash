const catchAsync = require('../utils/catchAsync');
const { ApiError } = require('../middleware/error');
const logger = require('../config/logger');
const User = require('../models/User');
const RefreshToken = require('../models/RefreshToken');
const jwt = require('jsonwebtoken');
const config = require('../config/env');
const crypto = require('crypto');

const generateAccessToken = (id) => {
  return jwt.sign({ id: id.toString() }, config.jwt.secret, {
    expiresIn: process.env.TOKEN_EXPIRE || '24h',
  });
};

const generateRefreshToken = async (userId, req) => {
  const token = crypto.randomBytes(40).toString('hex');
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

  await RefreshToken.create({
    token,
    user: userId,
    expiresAt,
    userAgent: req.headers['user-agent'],
    ipAddress: req.deviceInfo?.ip || req.ip || req.connection?.remoteAddress,
    deviceFingerprint: req.deviceInfo?.fingerprint || req.deviceFingerprint,
    lastSeenAt: new Date(),
    lastSeenIP: req.deviceInfo?.ip || req.ip || req.connection?.remoteAddress
  });

  return token;
};

const register = catchAsync(async (req, res) => {
  const { name, username, email, password } = req.body;

  if (await User.findOne({ email })) {
    throw new ApiError(400, 'Email already taken');
  }
  
  if (await User.findOne({ username })) {
      throw new ApiError(400, 'Username already taken');
  }

  const user = await User.create({ name, username, email, password });
  const accessToken = generateAccessToken(user._id);
  const refreshToken = await generateRefreshToken(user._id, req);

  // Set refresh token as httpOnly cookie
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });

  res.status(201).json({
    success: true,
    accessToken,
    refreshToken,
    user: {
      id: user._id,
      name: user.name,
      username: user.username,
      email: user.email,
      xp: user.xp,
      level: user.level,
      avatar: user.avatar,
      wins: user.wins,
      losses: user.losses,
      streak: user.streak,
      dsaSolved: user.dsaSolved
    }
  });
});

const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
      throw new ApiError(400, 'Invalid email or password');
  }

  const user = await User.findOne({ email });

  if (!user || !(await user.isPasswordMatch(password))) {
    return res.status(400).json({
        success: false,
        message: 'Invalid email or password'
    });
  }

  const accessToken = generateAccessToken(user._id);
  const refreshToken = await generateRefreshToken(user._id, req);

  // Set refresh token as httpOnly cookie
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });

  res.json({
    success: true,
    accessToken,
    refreshToken,
    user: {
      id: user._id,
      name: user.name,
      username: user.username,
      email: user.email,
      xp: user.xp,
      level: user.level,
      avatar: user.avatar,
      wins: user.wins,
      losses: user.losses,
      streak: user.streak,
      dsaSolved: user.dsaSolved
    }
  });
});

const logout = catchAsync(async (req, res) => {
  const refreshToken = req.body.refreshToken || req.cookies.refreshToken;
  
  if (refreshToken) {
    // Revoke the refresh token
    await RefreshToken.findOneAndUpdate(
      { token: refreshToken },
      { isRevoked: true }
    );
  }
  
  // Clear cookie
  res.clearCookie('refreshToken');
  
  res.status(200).json({ success: true, message: 'Logged out successfully' });
});

const refreshAccessToken = catchAsync(async (req, res) => {
  const refreshToken = req.body.refreshToken || req.cookies.refreshToken;
  
  if (!refreshToken) {
    throw new ApiError(401, 'Refresh token required');
  }
  
  // Find and validate refresh token
  const tokenDoc = await RefreshToken.findOne({ token: refreshToken }).populate('user');
  
  if (!tokenDoc || !tokenDoc.isValid()) {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }
  
  // Generate new access token
  const accessToken = generateAccessToken(tokenDoc.user._id);
  
  // Optional: Rotate refresh token for better security
  const newRefreshToken = await generateRefreshToken(tokenDoc.user._id, req);
  
  // Revoke old refresh token
  tokenDoc.isRevoked = true;
  tokenDoc.replacedBy = newRefreshToken;
  await tokenDoc.save();
  
  // Set new refresh token cookie
  res.cookie('refreshToken', newRefreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
  
  res.json({
    success: true,
    accessToken,
    refreshToken: newRefreshToken
  });
});

const getMe = catchAsync(async (req, res) => {
  const user = await User.findById(req.user.id);
  res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        xp: user.xp,
        level: user.level,
        avatar: user.avatar,
        wins: user.wins,
        losses: user.losses,
        streak: user.streak,
        dsaSolved: user.dsaSolved,
        statistics: user.statistics,
        createdAt: user.createdAt
      }
  });
});

const { OAuth2Client } = require('google-auth-library');
const client = new OAuth2Client(config.google.clientId);

const googleLogin = catchAsync(async (req, res) => {
    console.log('[Google Login] Request received');
    const { token } = req.body;
    
    if (!token) {
        console.error('[Google Login] No token provided');
        throw new ApiError(400, 'Google token is required');
    }
    
    console.log('[Google Login] Token received, length:', token.length);
    let name, email, picture;
    let tokenVerified = false;

    // Method 1: Try verifying as an ID Token (Standard for some flows)
    try {
        console.log('[Google Login] Attempting ID Token verification...');
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: config.google.clientId
        });
        const payload = ticket.getPayload();
        name = payload.name;
        email = payload.email;
        picture = payload.picture;
        tokenVerified = true;
        console.log('[Google Login] ID Token verified successfully');
    } catch (idTokenError) {
        console.warn("[Google Login] ID Token verification failed:", idTokenError.message);
    }
    
    // Method 2: Fallback to Access Token verification (Used by @react-oauth/google Implicit Flow)
    if (!tokenVerified) {
        try {
            console.log('[Google Login] Attempting Access Token verification...');
            const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (!userInfoResponse.ok) {
                const errorText = await userInfoResponse.text();
                console.error("[Google Login] UserInfo API failed:", userInfoResponse.status, errorText);
                throw new ApiError(401, 'Failed to verify Google access token');
            }

            const userData = await userInfoResponse.json();
            name = userData.name;
            email = userData.email;
            picture = userData.picture;
            tokenVerified = true;
            console.log('[Google Login] Access Token verified successfully');
        } catch (accessTokenError) {
            console.error("[Google Login] Access Token verification error:", accessTokenError);
            if (accessTokenError instanceof ApiError) {
                throw accessTokenError;
            }
            throw new ApiError(401, 'Invalid Google Token');
        }
    }
    
    if (!tokenVerified || !email) {
        console.error('[Google Login] Token verification failed completely');
        throw new ApiError(401, 'Could not verify Google token');
    }

    console.log('[Google Login] User data retrieved:', { name, email });

    let user = await User.findOne({ email });

    if (!user) {
        console.log('[Google Login] Creating new user for:', email);
        // Create new user
        // Generate random password as fallback
        const randomPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);
        user = await User.create({
            name,
            email,
            username: email.split('@')[0] + Math.floor(Math.random() * 1000), // Ensure unique username
            password: randomPassword,
            avatar: picture
        });
        console.log('[Google Login] New user created:', user._id);
    } else {
        console.log('[Google Login] Existing user found:', user._id);
    }

    const accessToken = generateAccessToken(user._id);
    const refreshToken = await generateRefreshToken(user._id, req);

    // Set refresh token as httpOnly cookie
    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.json({
        success: true,
        accessToken,
        refreshToken,
        user: {
            id: user._id,
            name: user.name,
            username: user.username,
            email: user.email,
            xp: user.xp,
            level: user.level,
            avatar: user.avatar,
            wins: user.wins,
            losses: user.losses,
            streak: user.streak,
            dsaSolved: user.dsaSolved
        }
    });
});

const emailService = require('../services/emailService');

const forgotPassword = catchAsync(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    throw new ApiError(404, 'No user found with this email');
  }
  
  // Generate token
  const resetToken = crypto.randomBytes(32).toString('hex');
  const passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  
  // Save to database
  try {
      user.resetPasswordToken = passwordResetToken;
      user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes
      await user.save({ validateBeforeSave: false });
  } catch (error) {
       console.error("Save Error:", error);
       return res.status(500).json({ success: false, message: 'Database Save Error: ' + error.message });
  }

  // Send email
  try {
      console.log('Attempting to send reset email...');
      const origin = req.headers.origin || 'http://localhost:5173';
      console.log('Origin:', origin);
      await emailService.sendResetPasswordEmail(user.email, resetToken, origin);
      
      res.status(200).json({ success: true, message: 'Token sent to email!' });
  } catch (err) {
      logger.error('Forgot Password Email Error:', err);
      // Clean up
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save({ validateBeforeSave: false });
      
      // Fail securely: Do not leak stack trace or internal error details
      throw new ApiError(500, 'Could not send reset email. Please try again later.');
  }
});

const resetPassword = catchAsync(async (req, res) => {
    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

    const user = await User.findOne({
        resetPasswordToken: hashedToken,
        resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
        throw new ApiError(400, 'Token is invalid or has expired');
    }

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    const accessToken = generateAccessToken(user._id);
    const refreshToken = await generateRefreshToken(user._id, req);

    res.status(200).json({
        success: true,
        accessToken,
        refreshToken,
        user: {
            id: user._id,
            name: user.name,
            username: user.username,
            email: user.email
        }
    });
});

module.exports = {
  register,
  login,
  logout,
  getMe,
  googleLogin,
  forgotPassword,
  resetPassword,
  refreshAccessToken
};
