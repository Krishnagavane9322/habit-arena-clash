const mongoose = require('mongoose');

const participantSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    battle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Battle',
      required: true,
    },
    hp: {
      type: Number,
      default: 100,
    },
    xp: {
      type: Number,
      default: 0,
    },
    streak: {
      current: { type: Number, default: 0 },
      longest: { type: Number, default: 0 }
    },
    hasShield: {
        type: Boolean,
        default: false
    },
    isActive: {
        type: Boolean,
        default: true
    }
  },
  {
    timestamps: true,
  }
);

participantSchema.index({ user: 1, battle: 1 }, { unique: true });

const Participant = mongoose.model('Participant', participantSchema);

module.exports = Participant;
