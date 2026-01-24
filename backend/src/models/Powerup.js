const mongoose = require('mongoose');

const powerupSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    description: {
        type: String,
        required: true
    },
    cost: {
        type: Number,
        required: true
    },
    effect: {
        type: String,
        required: true
    },
    icon: {
        type: String,
        default: 'zap'
    },
    category: {
        type: String,
        enum: ['offensive', 'defensive', 'utility'],
        default: 'utility'
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Powerup', powerupSchema);
