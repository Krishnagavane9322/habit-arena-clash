const mongoose = require('mongoose');

const problemSchema = mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    language: {
      type: String,
      enum: ['dsa', 'cpp', 'java', 'python', 'javascript'],
      default: 'dsa',
      trim: true,
    },
    tags: [{
      type: String,
      trim: true,
    }],
    xpReward: {
      type: Number,
      default: 50,
    },
    timeLimit: {
      type: Number, // in minutes
      default: 30,
    },
    starterCode: {
      type: String,
      default: '',
    },
    functionName: {
      type: String,
      default: '',
    },
    testCases: [{
      input: String,
      expectedOutput: String,
      isHidden: { type: Boolean, default: false }
    }],
    constraints: [{
      type: String,
    }],
    inputFormat: {
      type: String,
      default: '',
    },
    outputFormat: {
      type: String,
      default: '',
    },
    examples: [{
      input: String,
      output: String,
      explanation: String,
    }],
    hints: [{
      type: String,
    }],
    solution: {
      type: String,
      default: '',
    },
    isDailyChallenge: {
      type: Boolean,
      default: false,
    },
    dailyChallengeDate: {
      type: Date,
    },
    solvedBy: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
    submissions: {
      type: Number,
      default: 0,
    },
    successRate: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Add indexes for performance
problemSchema.index({ difficulty: 1, category: 1 });
problemSchema.index({ language: 1 });
problemSchema.index({ isDailyChallenge: 1, dailyChallengeDate: -1 });

const Problem = mongoose.model('Problem', problemSchema);

module.exports = Problem;
