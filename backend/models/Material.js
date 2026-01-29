const mongoose = require('mongoose');

const materialSchema = new mongoose.Schema({
    title: { type: String, required: true },
    type: { type: String, enum: ['LINK', 'PDF', 'VIDEO'], required: true },
    url: { type: String, required: true },
    levelId: { type: Number, required: true, ref: 'Level' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Material', materialSchema);
