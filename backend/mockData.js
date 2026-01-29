const mockData = {
    users: [
        {
            id: "u1",
            name: "Suryaraj Admin",
            email: "admin@codecircle.com",
            role: "ADMIN",
            currentLevel: 0,
            badges: [],
            isBlocked: false,
            profileImage: "https://ui-avatars.com/api/?name=Suryaraj+Admin",
        },
        {
            id: "u2",
            name: "Student One",
            rollNo: "20CS001",
            email: "student1@college.edu",
            department: "CSE",
            year: "3",
            phoneNumber: "1234567890",
            role: "STUDENT",
            currentLevel: 1,
            badges: ["BRONZE"],
            isBlocked: false,
            profileImage: "https://ui-avatars.com/api/?name=Student+One",
            streak: 5,
            lastLoginDate: new Date().toISOString(),
        },
        {
            id: "u3",
            name: "Student Two",
            rollNo: "20CS002",
            email: "student2@college.edu",
            department: "IT",
            year: "2",
            phoneNumber: "0987654321",
            role: "STUDENT",
            currentLevel: 2,
            badges: ["SILVER"],
            isBlocked: false,
            profileImage: "https://ui-avatars.com/api/?name=Student+Two",
        }
    ],
    levels: [
        {
            id: 1,
            title: "Basics of Programming",
            description: "Introduction to variables, loops, and logic.",
            durationMinutes: 30,
            passingScore: 70,
            category: "Fundamentals",
            shuffleQuestions: true,
            enableNegativeMarking: false,
            questions: [
                {
                    id: "q1",
                    text: "What is the result of 2 + 2?",
                    options: ["3", "4", "5", "22"],
                    correctAnswer: 1,
                },
                {
                    id: "q2",
                    text: "Which of these is a boolean?",
                    options: ["'true'", "42", "true", "null"],
                    correctAnswer: 2,
                }
            ]
        },
        {
            id: 2,
            title: "Data Structures",
            description: "Arrays, Linked Lists, and more.",
            durationMinutes: 45,
            passingScore: 60,
            category: "Advanced",
            questions: [
                {
                    id: "q3",
                    text: "What represents LIFO?",
                    options: ["Queue", "Stack", "Array", "Tree"],
                    correctAnswer: 1,
                }
            ]
        }
    ],
    announcements: [
        {
            id: "a1",
            title: "Welcome to Code Circle",
            message: "Get ready to ace your assessments!",
            date: new Date().toISOString(),
            priority: "high",
        },
        {
            id: "a2",
            title: "Maintenance Scheduled",
            message: "Server maintenance at midnight.",
            date: new Date(Date.now() - 86400000).toISOString(),
            priority: "low",
        }
    ],
    notifications: [
        {
            id: "n1",
            userId: "u2",
            title: "Level Unlocked",
            message: "You have unlocked Level 2!",
            date: new Date().toISOString(),
            read: false,
        }
    ],
    attempts: [
        {
            id: "att1",
            userId: "u2",
            levelId: 1,
            score: 80,
            passed: true,
            timestamp: new Date(Date.now() - 100000).toISOString(),
            attemptNumber: 1,
            violations: 0,
        }
    ],
    attendanceSessions: [
        {
            id: "sess1",
            name: "React Workshop",
            date: new Date().toISOString(),
            otp: "123456",
            isActive: true,
            createdAt: new Date().toISOString(),
        }
    ],
    attendanceRecords: [
        {
            id: "rec1",
            sessionId: "sess1",
            userId: "u2",
            timestamp: new Date().toISOString()
        }
    ],
    materials: [
        {
            id: "mat1",
            levelId: 1,
            title: "Introduction to React Guide",
            type: "PDF",
            url: "https://example.com/react-guide.pdf"
        }
    ],
    settings: {
        strictMode: true,
        allowRetakes: false,
        maintenanceMode: false
    },
    logs: [
        {
            id: "log1",
            adminName: "Suryaraj Admin",
            action: "System Init",
            details: "Backend initialized",
            timestamp: new Date().toISOString()
        }
    ],
    adminNotes: []
};

module.exports = mockData;
