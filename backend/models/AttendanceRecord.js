const mongoose = require('mongoose');

const attendanceRecordSchema = new mongoose.Schema({
    sessionId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'AttendanceSession' },
    userId: { type: String, required: true, ref: 'User' },
    timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AttendanceRecord', attendanceRecordSchema);
