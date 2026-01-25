const mongoose = require('mongoose');

const dsaBattleMatchSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  mode: {
    type: String,
    enum: ['1v1', 'group', 'tournament'],
    required: true
  },
  problem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Problem',
    required: true
  },
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  participants: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    submittedAt: Date,
    submission: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Submission'
    },
    rank: Number,
    score: {
      type: Number,
      default: 0
    },
    solveTime: Number, // milliseconds
    attempts: {
      type: Number,
      default: 0
    }
  }],
  maxParticipants: {
    type: Number,
    default: function() {
      return this.mode === '1v1' ? 2 : this.mode === 'group' ? 10 : 16;
    }
  },
  startTime: {
    type: Date,
    required: true
  },
  endTime: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['waiting', 'active', 'completed', 'cancelled'],
    default: 'waiting'
  },
  winner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  rankings: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rank: Number,
    score: Number,
    xpAwarded: Number
  }],
  // Tournament specific fields
  tournamentRound: {
    type: Number,
    default: 1
  },
  tournamentBracket: {
    type: String
  },
  nextMatch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DSABattleMatch'
  },
  xpReward: {
    first: { type: Number, default: 100 },
    second: { type: Number, default: 50 },
    third: { type: Number, default: 25 },
    participation: { type: Number, default: 10 }
  }
}, {
  timestamps: true
});

// Indexes
dsaBattleMatchSchema.index({ status: 1, startTime: 1 });
dsaBattleMatchSchema.index({ mode: 1, status: 1 });
dsaBattleMatchSchema.index({ creator: 1 });
dsaBattleMatchSchema.index({ 'participants.user': 1 });

// Methods
dsaBattleMatchSchema.methods.canJoin = function(userId) {
  if (this.status !== 'waiting') return false;
  if (this.participants.length >= this.maxParticipants) return false;
  if (this.participants.some(p => p.user.toString() === userId.toString())) return false;
  if (new Date() > this.startTime) return false;
  return true;
};

dsaBattleMatchSchema.methods.calculateRankings = function() {
  // Sort participants by solve time (fastest first), then by attempts (fewer is better)
  const sorted = this.participants
    .filter(p => p.submittedAt)
    .sort((a, b) => {
      if (a.solveTime !== b.solveTime) {
        return a.solveTime - b.solveTime;
      }
      return a.attempts - b.attempts;
    });
  
  // Assign ranks and scores
  sorted.forEach((participant, index) => {
    participant.rank = index + 1;
    participant.score = Math.max(0, 100 - (index * 10)); // 100, 90, 80, etc.
  });
  
  // Update rankings array
  this.rankings = sorted.map(p => ({
    user: p.user,
    rank: p.rank,
    score: p.score,
    xpAwarded: this.calculateXPReward(p.rank)
  }));
  
  if (sorted.length > 0) {
    this.winner = sorted[0].user;
  }
};

dsaBattleMatchSchema.methods.calculateXPReward = function(rank) {
  if (rank === 1) return this.xpReward.first;
  if (rank === 2) return this.xpReward.second;
  if (rank === 3) return this.xpReward.third;
  return this.xpReward.participation;
};

const DSABattleMatch = mongoose.model('DSABattleMatch', dsaBattleMatchSchema);

module.exports = DSABattleMatch;
