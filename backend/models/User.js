const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String, default: 'password123' },
    name: { type: String, required: true },
    rollNo: { type: String, sparse: true }, // Optional for admins
    department: String,
    phoneNumber: String,
    year: String,
    currentLevel: { type: Number, default: 1 },
    badges: [String],
    streak: { type: Number, default: 0 },
    role: { type: String, enum: ['STUDENT', 'ADMIN'], default: 'STUDENT' },
    isBlocked: { type: Boolean, default: false },
    profileImage: String,
    adminNotes: [{
        note: String,
        by: String,
        timestamp: { type: Date, default: Date.now }
    }],
    createdAt: { type: Date, default: Date.now }
});

// Add unique index for rollNo only when it exists
userSchema.index({ rollNo: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('User', userSchema);
