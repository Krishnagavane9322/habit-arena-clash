const mongoose = require('mongoose');

const battleSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ['habit', 'dsa', 'coding'],
      default: 'habit',
      required: true,
    },
    description: {
      type: String,
      trim: true,
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    registrationDeadline: {
      type: Date,
      required: false,
    },
    endDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['upcoming', 'active', 'completed'],
      default: 'upcoming',
    },
    maxParticipants: {
        type: Number,
        default: 10
    },
    visibility: {
        type: String,
        enum: ['public', 'private'],
        default: 'public'
    },
    problems: [{
      problemId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Problem'
      },
      problemType: {
        type: String,
        enum: ['dsa', 'coding'],
        default: 'dsa'
      },
      xpReward: {
        type: Number,
        default: 50
      },
      addedAt: {
        type: Date,
        default: Date.now
      }
    }]
  },
  {
    timestamps: true,
  }
);

// Automatically update battle status based on dates
battleSchema.pre('save', function() {
  const now = new Date();
  const start = new Date(this.startDate);
  const end = new Date(this.endDate);
  
  if (now < start) {
    this.status = 'upcoming';
  } else if (now >= start && now <= end) {
    this.status = 'active';
  } else {
    this.status = 'completed';
  }
});

// Add indexes for performance
battleSchema.index({ status: 1 });
battleSchema.index({ startDate: 1, endDate: 1 });
battleSchema.index({ creator: 1 });

const Battle = mongoose.model('Battle', battleSchema);

module.exports = Battle;
