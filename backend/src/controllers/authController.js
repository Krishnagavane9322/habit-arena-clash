const catchAsync = require('../utils/catchAsync');
const { ApiError } = require('../middleware/error');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const config = require('../config/env');

const generateToken = (id) => {
  return jwt.sign({ id }, config.jwt.secret, {
    expiresIn: config.jwt.expiration,
  });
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
  const token = generateToken(user._id);

  res.status(201).json({
    success: true,
    token,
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
    console.log(`Login failed for ${email}: Invalid credentials or user not found`);
    return res.status(400).json({
        success: false,
        message: 'Invalid email or password'
    });
  }

  const token = generateToken(user._id);

  res.json({
    success: true,
    token,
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

const logout = (req, res) => {
  res.status(200).json({ success: true, message: 'Logged out successfully' });
};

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
    const { token } = req.body;
    
    let name, email, picture;

    try {
        // Method 1: Try verifying as an ID Token (Standard for some flows)
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: config.google.clientId
        });
        const payload = ticket.getPayload();
        name = payload.name;
        email = payload.email;
        picture = payload.picture;
    } catch (idTokenError) {
        // Method 2: Fallback to Access Token verification (Used by @react-oauth/google Implicit Flow)
        try {
            const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (!userInfoResponse.ok) {
                throw new Error('Failed to verify access token');
            }

            const userData = await userInfoResponse.json();
            name = userData.name;
            email = userData.email;
            picture = userData.picture;
        } catch (accessTokenError) {
            console.error("Google verify error:", accessTokenError);
            throw new Error('Invalid Google Token');
        }
    }

    let user = await User.findOne({ email });

    if (!user) {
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
    }

    const jwtToken = generateToken(user._id);

    res.json({
        success: true,
        token: jwtToken,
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

const crypto = require('crypto');
const emailService = require('../services/emailService');

const forgotPassword = catchAsync(async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email });
  
  // SECURITY: Fix User Enumeration
  // We do not reveal if the user exists or not.
  if (user) {
    try {
      // Generate token
      const resetToken = crypto.randomBytes(32).toString('hex');
      const passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');

      // Save to database
      user.resetPasswordToken = passwordResetToken;
      user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes
      await user.save({ validateBeforeSave: false });

      // Send email
      console.log('Attempting to send reset email...');
      const origin = req.headers.origin || 'http://localhost:5173';
      console.log('Origin:', origin);
      await emailService.sendResetPasswordEmail(user.email, resetToken, origin);
    } catch (err) {
      // Clean up
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save({ validateBeforeSave: false }).catch(() => {});
      
      // SECURITY: Fix Stack Trace Leak
      // Use next(err) to let centralized error handler handle it securely (hides stack in prod)
      return next(new ApiError(500, 'Could not send reset email'));
    }
  }

  // Always return generic success to prevent user enumeration
  res.status(200).json({ success: true, message: 'If that email address is in our database, we have sent a reset link.' });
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

    const token = generateToken(user._id);

    res.status(200).json({
        success: true,
        token,
        data: { user }
    });
});

module.exports = {
  register,
  login,
  logout,
  getMe,
  googleLogin,
  forgotPassword,
  resetPassword
};
