const mongoose = require('mongoose');

const cheatReportSchema = new mongoose.Schema({
  reportedUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  problem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Problem',
    required: true
  },
  submittedCode: {
    type: String,
    required: true
  },
  suspiciousMatches: [{
    matchedSubmission: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Submission'
    },
    matchedUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    similarityScore: {
      type: Number,
      required: true
    },
    detectionMethod: {
      type: String,
      enum: ['fingerprint', 'levenshtein', 'jaccard'],
      required: true
    }
  }],
  status: {
    type: String,
    enum: ['pending', 'reviewed', 'confirmed', 'dismissed'],
    default: 'pending',
    index: true
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium',
    index: true
  },
  reviewedAt: {
    type: Date
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewNotes: {
    type: String
  },
  actionTaken: {
    type: String,
    enum: ['none', 'warning', 'submission_removed', 'user_banned']
  }
}, {
  timestamps: true
});

// Indexes for efficient querying
cheatReportSchema.index({ reportedUser: 1, createdAt: -1 });
cheatReportSchema.index({ status: 1, severity: -1 });

const CheatReport = mongoose.model('CheatReport', cheatReportSchema);

module.exports = CheatReport;
