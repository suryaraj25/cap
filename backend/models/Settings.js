const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
    allowRegistration: { type: Boolean, default: true },
    maintenanceMode: { type: Boolean, default: false },
    showLeaderboard: { type: Boolean, default: true },
    allowRetakes: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Settings', settingsSchema);
