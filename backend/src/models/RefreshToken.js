const mongoose = require('mongoose');

const refreshTokenSchema = mongoose.Schema(
  {
    token: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    expiresAt: {
      type: Date,
      required: true,
      index: true
    },
    isRevoked: {
      type: Boolean,
      default: false
    },
    revokedReason: {
      type: String
    },
    replacedBy: {
      type: String
    },
    userAgent: {
      type: String
    },
    ipAddress: {
      type: String
    },
    deviceFingerprint: {
      type: String,
      index: true
    },
    lastSeenAt: {
      type: Date
    },
    lastSeenIP: {
      type: String
    }
  },
  {
    timestamps: true,
  }
);

// Index for cleanup of expired tokens
refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Method to check if token is expired
refreshTokenSchema.methods.isExpired = function() {
  return Date.now() >= this.expiresAt.getTime();
};

// Method to check if token is valid
refreshTokenSchema.methods.isValid = function() {
  return !this.isRevoked && !this.isExpired();
};

const RefreshToken = mongoose.model('RefreshToken', refreshTokenSchema);

module.exports = RefreshToken;
