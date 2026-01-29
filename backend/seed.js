const connectDB = require('./db');
const mockData = require('./mockData');

// Import Models
const User = require('./models/User');
const Level = require('./models/Level');
const Attempt = require('./models/Attempt');
const AttendanceSession = require('./models/AttendanceSession');
const Announcement = require('./models/Announcement');
const Material = require('./models/Material');
const Settings = require('./models/Settings');

const seedDatabase = async () => {
    try {
        // Connect to MongoDB
        await connectDB();

        console.log('🗑️  Clearing existing data...');
        await Promise.all([
            User.deleteMany({}),
            Level.deleteMany({}),
            Attempt.deleteMany({}),
            AttendanceSession.deleteMany({}),
            Announcement.deleteMany({}),
            Material.deleteMany({}),
            Settings.deleteMany({})
        ]);

        console.log('✅ Database cleared!');

        // Seed Users - Add default password for users without one
        console.log('👥 Seeding users...');
        const usersToInsert = mockData.users.map(u => {
            const user = { ...u };
            delete user.id; // Remove old id field
            if (!user.password) user.password = 'password123';
            return user;
        });
        const users = await User.insertMany(usersToInsert);
        console.log(`✅ ${users.length} users created`);

        // Seed Levels
        console.log('📚 Seeding levels...');
        const levelsToInsert = mockData.levels.map(l => {
            const level = { ...l };
            // Don't delete level.id - it's a custom field, not the MongoDB _id
            return level;
        });
        const levels = await Level.insertMany(levelsToInsert);
        console.log(`✅ ${levels.length} levels created`);

        // Seed Attendance Sessions
        console.log('📅 Seeding attendance sessions...');
        const sessionsToInsert = mockData.attendanceSessions.map(s => {
            const session = { ...s };
            delete session.id;
            return session;
        });
        const sessions = await AttendanceSession.insertMany(sessionsToInsert);
        console.log(`✅ ${sessions.length} sessions created`);

        // Seed Materials
        console.log('📖 Seeding materials...');
        const materialsToInsert = mockData.materials.map(m => {
            const material = { ...m };
            delete material.id;
            return material;
        });
        const materials = await Material.insertMany(materialsToInsert);
        console.log(`✅ ${materials.length} materials created`);

        // Seed Announcements
        console.log('📢 Seeding announcements...');
        const announcementsToInsert = mockData.announcements.map(a => ({
            title: a.title,
            message: a.message,
            priority: a.priority.toUpperCase(),
            timestamp: a.date
        }));
        const announcements = await Announcement.insertMany(announcementsToInsert);
        console.log(`✅ ${announcements.length} announcements created`);

        // Seed Settings
        console.log('⚙️  Seeding settings...');
        const settings = await Settings.create({
            allowRegistration: true,
            maintenanceMode: mockData.settings.maintenanceMode || false,
            showLeaderboard: true,
            allowRetakes: mockData.settings.allowRetakes !== undefined ? mockData.settings.allowRetakes : true
        });
        console.log(`✅ Settings created`);

        console.log('\n🎉 Database seeding completed successfully!');
        console.log('\n📝 Login credentials:');
        console.log('   Admin: admin@codecircle.com / password123');
        console.log('   Student: student1@college.edu / password123\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:');
        console.error(error);
        process.exit(1);
    }
};

seedDatabase();
