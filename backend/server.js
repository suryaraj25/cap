const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./db');

// Import Models
const User = require('./models/User');
const Level = require('./models/Level');
const Attempt = require('./models/Attempt');
const AttendanceSession = require('./models/AttendanceSession');
const AttendanceRecord = require('./models/AttendanceRecord');
const Announcement = require('./models/Announcement');
const Material = require('./models/Material');
const Settings = require('./models/Settings');
const ActivityLog = require('./models/ActivityLog');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

app.use(cors());
app.use(express.json());

// Serve static files from frontend dist folder
app.use(express.static(path.join(__dirname, '../frontend/dist')));

// Root endpoint
app.get('/', (req, res) => {
    res.send('Code Circle Backend is running with MongoDB');
});

// ===== USERS =====
app.get('/api/users', async (req, res) => {
    try {
        const users = await User.find();
        // Map _id to id for frontend compatibility
        const usersWithId = users.map(u => ({
            ...u.toObject(),
            id: u._id.toString()
        }));
        res.json(usersWithId);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/users', async (req, res) => {
    try {
        const newUser = new User(req.body);
        await newUser.save();
        res.status(201).json(newUser);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.put('/api/users/:id', async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!user) return res.status(404).json({ error: "User not found" });
        res.json(user);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.get('/api/users/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ===== LEVELS (Assessments) =====
app.get('/api/levels', async (req, res) => {
    try {
        const levels = await Level.find().sort({ id: 1 });
        res.json(levels);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/levels/:id', async (req, res) => {
    try {
        const level = await Level.findOne({ id: parseInt(req.params.id) });
        if (!level) return res.status(404).json({ message: 'Level not found' });
        res.json(level);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/levels', async (req, res) => {
    try {
        const level = new Level(req.body);
        await level.save();
        res.status(201).json(level);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.put('/api/levels/:id', async (req, res) => {
    try {
        const level = await Level.findOneAndUpdate(
            { id: parseInt(req.params.id) },
            req.body,
            { new: true }
        );
        if (!level) return res.status(404).json({ error: "Level not found" });
        res.json(level);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.delete('/api/levels/:id', async (req, res) => {
    try {
        await Level.findOneAndDelete({ id: parseInt(req.params.id) });
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ===== ANNOUNCEMENTS =====
app.get('/api/announcements', async (req, res) => {
    try {
        const announcements = await Announcement.find().sort({ timestamp: -1 });
        const announcementsWithId = announcements.map(a => ({
            ...a.toObject(),
            id: a._id.toString()
        }));
        res.json(announcementsWithId);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/announcements', async (req, res) => {
    try {
        const announcement = new Announcement(req.body);
        await announcement.save();
        res.status(201).json({
            ...announcement.toObject(),
            id: announcement._id.toString()
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.delete('/api/announcements/:id', async (req, res) => {
    try {
        await Announcement.findByIdAndDelete(req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ===== ATTEMPTS =====
app.get('/api/attempts', async (req, res) => {
    try {
        const { userId } = req.query;
        const query = userId ? { userId } : {};
        const attempts = await Attempt.find(query).sort({ timestamp: -1 });
        res.json(attempts);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/attempts', async (req, res) => {
    try {
        const newAttempt = new Attempt(req.body);
        await newAttempt.save();
        res.status(201).json(newAttempt);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// ===== ATTENDANCE SESSIONS =====
app.get('/api/attendance/sessions', async (req, res) => {
    try {
        const sessions = await AttendanceSession.find().sort({ createdAt: -1 });
        // Map _id to id for frontend compatibility
        const sessionsWithId = sessions.map(s => ({
            ...s.toObject(),
            id: s._id.toString()
        }));
        res.json(sessionsWithId);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/attendance/sessions', async (req, res) => {
    try {
        // Generate a 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        const newSession = new AttendanceSession({
            ...req.body,
            otp,
            isActive: true
        });

        await newSession.save();
        // Return with id field for frontend
        res.status(201).json({
            ...newSession.toObject(),
            id: newSession._id.toString()
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.put('/api/attendance/sessions/:id', async (req, res) => {
    try {
        if (!req.params.id || req.params.id === 'undefined') {
            return res.status(400).json({ error: "Invalid session ID" });
        }

        // If session is being activated, generate a new OTP
        let updateData = { ...req.body };
        if (req.body.isActive === true) {
            updateData.otp = Math.floor(100000 + Math.random() * 900000).toString();
        }

        const session = await AttendanceSession.findByIdAndUpdate(req.params.id, updateData, { new: true });
        if (!session) return res.status(404).json({ error: "Session not found" });
        res.json({
            ...session.toObject(),
            id: session._id.toString()
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// ===== ATTENDANCE RECORDS =====
app.get('/api/attendance/records', async (req, res) => {
    try {
        const records = await AttendanceRecord.find().populate('sessionId').populate('userId');
        res.json(records);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/attendance/stats/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const userRecords = await AttendanceRecord.find({ userId }).populate('sessionId');
        const sessions = await AttendanceSession.find();

        const history = userRecords.map(r => ({
            eventName: r.sessionId?.name || 'Unknown',
            date: r.sessionId?.date || r.timestamp,
            timestamp: r.timestamp
        }));

        res.json({
            attendedCount: userRecords.length,
            totalEvents: sessions.length,
            percentage: sessions.length > 0 ? Math.round((userRecords.length / sessions.length) * 100) : 0,
            history
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/attendance/mark', async (req, res) => {
    try {
        const { userId, otp } = req.body;
        const activeSession = await AttendanceSession.findOne({ isActive: true, otp });

        if (!activeSession) {
            return res.json({ success: false, message: 'Invalid or Expired OTP' });
        }

        const existing = await AttendanceRecord.findOne({
            sessionId: activeSession._id,
            userId
        });

        if (existing) {
            return res.json({ success: false, message: 'Attendance already marked.' });
        }

        const newRecord = new AttendanceRecord({
            sessionId: activeSession._id,
            userId
        });

        await newRecord.save();
        res.json({ success: true, message: `Present marked for: ${activeSession.name}` });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ===== MATERIALS =====
app.get('/api/materials', async (req, res) => {
    try {
        const materials = await Material.find().sort({ createdAt: -1 });
        res.json(materials);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/materials', async (req, res) => {
    try {
        const material = new Material(req.body);
        await material.save();
        res.json(material);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.delete('/api/materials/:id', async (req, res) => {
    try {
        await Material.findByIdAndDelete(req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ===== SETTINGS & LOGS =====
app.get('/api/settings', async (req, res) => {
    try {
        let settings = await Settings.findOne();
        if (!settings) {
            settings = new Settings();
            await settings.save();
        }
        res.json(settings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/settings', async (req, res) => {
    try {
        let settings = await Settings.findOne();
        if (!settings) {
            settings = new Settings(req.body);
        } else {
            Object.assign(settings, req.body);
        }
        await settings.save();
        res.json(settings);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.get('/api/logs', async (req, res) => {
    try {
        const logs = await ActivityLog.find().sort({ timestamp: -1 }).limit(100);
        res.json(logs);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/logs', async (req, res) => {
    try {
        const log = new ActivityLog(req.body);
        await log.save();
        res.json(log);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// ===== LEADERBOARD =====
app.get('/api/leaderboard', async (req, res) => {
    try {
        const students = await User.find({ role: { $ne: 'ADMIN' } });
        const attempts = await Attempt.find();

        const lb = students.map(u => {
            const uAttempts = attempts.filter(a => a.userId === u._id.toString());
            const totalScore = uAttempts.reduce((acc, curr) => acc + curr.score, 0);
            return {
                ...u.toObject(),
                totalScore,
                testsTaken: uAttempts.length
            };
        }).sort((a, b) => b.totalScore - a.totalScore);

        res.json(lb);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ===== LOGIN =====
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });

        if (user) {
            res.json({ token: "mock-jwt-token", user });
        } else {
            res.status(401).json({ message: "Invalid credentials" });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Serve frontend - this must be LAST so API routes are matched first
app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
