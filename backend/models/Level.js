const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
    id: String,
    text: { type: String, required: true },
    options: [String],
    correctAnswer: { type: Number, required: true }
});

const levelSchema = new mongoose.Schema({
    id: { type: Number, required: true, unique: true },
    title: { type: String, required: true },
    description: String,
    category: String,
    durationMinutes: { type: Number, required: true },
    passingScore: { type: Number, required: true },
    questions: [questionSchema],
    enableNegativeMarking: { type: Boolean, default: false },
    shuffleQuestions: { type: Boolean, default: true },
    showAnswersAfter: { type: Boolean, default: false },
    startDate: String,
    endDate: String,
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Level', levelSchema);
