const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
      private: true,
    },
    avatar: {
      type: String,
      default: '',
    },
    bio: {
      type: String,
      default: '',
      maxlength: 500
    },
    // User Stats (XP, HP, Level)
    xp: {
      type: Number,
      default: 0,
    },
    hp: {
      type: Number,
      default: 100,
    },
    level: {
      type: Number,
      default: 1,
    },
    badges: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Badge',
    }],
    // Unified power-up schema
    powerups: [{
        type: {
            type: String,
            enum: ['Shield', 'Time Freeze', 'Double XP', 'Revive Token'],
            required: true
        },
        quantity: {
            type: Number,
            default: 0,
            min: 0
        },
        lastUsedAt: {
            type: Date
        },
        cooldownUntil: {
            type: Date
        }
    }],
    activePowerups: [{
        type: {
            type: String,
            enum: ['Shield', 'Double XP', 'Time Freeze'],
        },
        activatedAt: {
            type: Date,
            default: Date.now
        },
        expiresAt: Date
    }],
    // DSA Stats
    dsaSolved: [{
        problemId: { type: mongoose.Schema.Types.Mixed }, // Accept both ObjectId and String
        solvedAt: { type: Date, default: Date.now }
    }],
    wins: { type: Number, default: 0 },
    losses: { type: Number, default: 0 },
    streak: {
        current: { type: Number, default: 0 },
        longest: { type: Number, default: 0 },
        lastActiveDate: { type: Date }
    },
    // Statistics for profile
    statistics: {
        battlesJoined: { type: Number, default: 0 },
        battlesWon: { type: Number, default: 0 },
        battlesLost: { type: Number, default: 0 },
        bestStreak: { type: Number, default: 0 }
    },
    resetPasswordToken: String,
    resetPasswordExpire: Date
  },
  {
    timestamps: true,
  }
);

userSchema.methods.isPasswordMatch = async function (password) {
  const user = this;
  if (!user.password) return false; // Safety check
  return bcrypt.compare(password, user.password);
};

// Auto-exclude sensitive fields from JSON responses
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  delete user.resetPasswordToken;
  delete user.resetPasswordExpire;
  return user;
};

userSchema.pre('save', async function () {
  const user = this;
  if (user.isModified('password')) {
    user.password = await bcrypt.hash(user.password, 12); // Increased to 12 rounds
  }
  // Recalculate level based on XP
  user.level = Math.floor(user.xp / 1000) + 1;
});

// Add indexes for performance
userSchema.index({ xp: -1 });
userSchema.index({ 'statistics.wins': -1 });
userSchema.index({ 'streak.longest': -1 });

const User = mongoose.model('User', userSchema);

module.exports = User;
