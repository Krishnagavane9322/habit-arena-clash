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
    powerups: [{
        type: {
             type: String,
             enum: ['Shield', 'Time Freeze', 'Double XP', 'Revive Token'],
        },
        count: {
            type: Number,
            default: 0
        }
    }],
    activePowerups: [{
        type: {
            type: String,
            enum: ['Shield', 'Double XP'],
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

userSchema.pre('save', async function () {
  const user = this;
  if (user.isModified('password')) {
    user.password = await bcrypt.hash(user.password, 8);
  }
  // Recalculate level based on XP
  user.level = Math.floor(user.xp / 1000);
});

const User = mongoose.model('User', userSchema);

module.exports = User;
