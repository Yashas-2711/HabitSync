const mongoose = require('mongoose');

const logSchema = new mongoose.Schema({
    habit: { type: mongoose.Schema.Types.ObjectId, ref: 'Habit', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true }, // Format: YYYY-MM-DD
    status: { type: String, enum: ['done', 'missed'], required: true }
}, { timestamps: true });

// Ensure one log per habit per day
logSchema.index({ habit: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Log', logSchema);
