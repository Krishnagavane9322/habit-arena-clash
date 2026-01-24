const mongoose = require('mongoose');

const dsaBattleSchema = mongoose.Schema(
  {
    name: { type: String, required: true },
    participants: [{
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      status: { type: String, enum: ['joined', 'submitted'], default: 'joined' },
      score: { type: Number, default: 0 },
      timeTaken: { type: Number } // ms
    }],
    problem: { type: mongoose.Schema.Types.ObjectId, ref: 'Problem' },
    status: { type: String, enum: ['waiting', 'active', 'finished'], default: 'waiting' },
    startTime: { type: Date },
    endTime: { type: Date },
    type: { type: String, enum: ['1v1', 'group'], default: 'group' }
  },
  { timestamps: true }
);

const DSABattle = mongoose.model('DSABattle', dsaBattleSchema);

module.exports = DSABattle;
