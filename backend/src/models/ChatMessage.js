const mongoose = require('mongoose');

const chatMessageSchema = mongoose.Schema({
  battle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Battle',
    required: true,
    index: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  message: {
    type: String,
    required: true,
    maxlength: 500,
    trim: true
  },
  type: {
    type: String,
    enum: ['text', 'system', 'achievement'],
    default: 'text'
  }
}, {
  timestamps: true
});

// Index for efficient queries
chatMessageSchema.index({ battle: 1, createdAt: -1 });

module.exports = mongoose.model('ChatMessage', chatMessageSchema);
