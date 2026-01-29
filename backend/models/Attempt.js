const mongoose = require('mongoose');

const attemptSchema = new mongoose.Schema({
    userId: { type: String, required: true, ref: 'User' },
    levelId: { type: Number, required: true, ref: 'Level' },
    score: { type: Number, required: true },
    passed: { type: Boolean, required: true },
    answers: { type: Map, of: Number }, // questionId -> selectedOptionIndex
    attemptNumber: Number,
    violations: { type: Number, default: 0 },
    timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Attempt', attemptSchema);
