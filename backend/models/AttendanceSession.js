const mongoose = require('mongoose');

const attendanceSessionSchema = new mongoose.Schema({
    name: { type: String, required: true },
    otp: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    date: { type: Date, default: Date.now },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AttendanceSession', attendanceSessionSchema);
