const mongoose = require('mongoose');

const submissionSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    problem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Problem',
      required: true,
      index: true
    },
    code: {
      type: String,
      required: true
    },
    language: {
      type: String,
      enum: ['python', 'javascript', 'cpp', 'java'],
      required: true
    },
    status: {
      type: String,
      enum: ['accepted', 'wrong_answer', 'time_limit_exceeded', 'runtime_error', 'compilation_error'],
      required: true
    },
    testResults: [{
      testCase: Number,
      passed: Boolean,
      input: String,
      expectedOutput: String,
      actualOutput: String,
      error: String,
      executionTime: Number, // milliseconds
      memory: Number // bytes
    }],
    totalTests: {
      type: Number,
      required: true
    },
    passedTests: {
      type: Number,
      required: true
    },
    executionTime: {
      type: Number, // milliseconds
      default: 0
    },
    memory: {
      type: Number, // bytes
      default: 0
    },
    xpEarned: {
      type: Number,
      default: 0
    },
    isFirstSolve: {
      type: Boolean,
      default: false
    },
    battle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Battle',
      default: null
    }
  },
  {
    timestamps: true,
  }
);

// Compound index for user's problem submissions
submissionSchema.index({ user: 1, problem: 1, createdAt: -1 });

// Index for battle submissions
submissionSchema.index({ battle: 1, createdAt: -1 });

const Submission = mongoose.model('Submission', submissionSchema);

module.exports = Submission;
