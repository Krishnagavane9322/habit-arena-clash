const mongoose = require('mongoose');

const checkInSchema = mongoose.Schema(
  {
    participant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Participant',
      required: true,
    },
    battle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Battle',
      required: true,
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    date: {
      type: Date,
      default: Date.now,
    },
    note: {
      type: String,
    },
    image: {
        type: String // URL to image if uploaded
    },
    isValid: {
        type: Boolean,
        default: true
    }
  },
  {
    timestamps: true,
  }
);

// Ensure one check-in per day per participant per battle logic handled in controller usually, 
// but can add compound index if we normalize date to midnight.

const CheckIn = mongoose.model('CheckIn', checkInSchema);

module.exports = CheckIn;
