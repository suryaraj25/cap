
import { User, Level, Attempt, UserRole, AttendanceSession, AttendanceRecord, Announcement, StudyMaterial, ActivityLog, SystemSettings, Notification, AdminNote } from '../types';
import { INITIAL_LEVELS, INITIAL_STUDENTS, ADMIN_USERNAMES, INITIAL_ADMIN_TEMPLATE } from '../constants';

const STORAGE_KEYS = {
  USERS: 'ccap_users',
  ATTEMPTS: 'ccap_attempts',
  SESSION: 'ccap_session',
  LEVELS: 'ccap_levels',
  ATTENDANCE_SESSIONS: 'ccap_att_sessions',
  ATTENDANCE_RECORDS: 'ccap_att_records',
  ANNOUNCEMENTS: 'ccap_announcements',
  MATERIALS: 'ccap_materials',
  LOGS: 'ccap_logs',
  SETTINGS: 'ccap_settings',
  NOTIFICATIONS: 'ccap_notifications',
  ADMIN_NOTES: 'ccap_admin_notes'
};

// ... (Helper functions generateMockAnswers and generateMockAttempts remain the same) ...
const generateMockAnswers = (levelId: number): Record<string, number> => {
    const level = INITIAL_LEVELS.find(l => l.id === levelId);
    const answers: Record<string, number> = {};
    if (level) {
        level.questions.forEach(q => {
            answers[q.id] = Math.random() > 0.3 ? q.correctAnswer : Math.floor(Math.random() * 4);
        });
    }
    return answers;
};

const generateMockAttempts = (users: User[]): Attempt[] => {
  const attempts: Attempt[] = [];
  users.forEach(user => {
    if (user.role === UserRole.ADMIN) return;
    const score1 = Math.floor(Math.random() * 40) + 60;
    attempts.push({
      id: `att-${user.id}-1`,
      userId: user.id,
      levelId: 1,
      score: score1,
      passed: score1 >= 70,
      timestamp: new Date(Date.now() - Math.random() * 10000000).toISOString(),
      attemptNumber: 1,
      violations: Math.random() > 0.9 ? 1 : 0,
      answers: generateMockAnswers(1)
    });
    if (score1 >= 70 && Math.random() > 0.3) {
       const score2 = Math.floor(Math.random() * 50) + 40;
       attempts.push({
        id: `att-${user.id}-2`,
        userId: user.id,
        levelId: 2,
        score: score2,
        passed: score2 >= 60,
        timestamp: new Date().toISOString(),
        attemptNumber: 1,
        violations: 0,
        answers: generateMockAnswers(2)
      });
    }
  });
  return attempts;
};

const MOCK_ANNOUNCEMENTS: Announcement[] = [
    { id: '1', title: 'Welcome to C-CAP', message: 'The assessment portal is now live.', date: new Date().toISOString(), priority: 'high' },
];

const MOCK_MATERIALS: StudyMaterial[] = [
    { id: 'm1', levelId: 1, title: 'HTML5 Fundamentals PDF', type: 'PDF', url: '#' },
];

const initDB = () => {
  let currentUsers: User[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
  if (!Array.isArray(currentUsers)) currentUsers = [];

  const existingIds = new Set(currentUsers.map(u => u.id));
  const missingStudents = INITIAL_STUDENTS.filter(u => !existingIds.has(u.id));

  if (missingStudents.length > 0) {
      currentUsers = [...currentUsers, ...missingStudents];
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(currentUsers));
  }

  // Force fix specifics
  const specificUserIndex = currentUsers.findIndex(u => u.id === '7376221100');
  if (specificUserIndex !== -1) {
     if (currentUsers[specificUserIndex].password !== 'password123') {
         currentUsers[specificUserIndex].password = 'password123';
         currentUsers[specificUserIndex].isBlocked = false;
         localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(currentUsers));
     }
  }

  const attCheck = localStorage.getItem(STORAGE_KEYS.ATTEMPTS);
  if (!attCheck || JSON.parse(attCheck || '[]').length === 0) {
    const mockAttempts = generateMockAttempts(currentUsers);
    localStorage.setItem(STORAGE_KEYS.ATTEMPTS, JSON.stringify(mockAttempts));
  }
  if (!localStorage.getItem(STORAGE_KEYS.LEVELS)) localStorage.setItem(STORAGE_KEYS.LEVELS, JSON.stringify(INITIAL_LEVELS));
  if (!localStorage.getItem(STORAGE_KEYS.ANNOUNCEMENTS)) localStorage.setItem(STORAGE_KEYS.ANNOUNCEMENTS, JSON.stringify(MOCK_ANNOUNCEMENTS));
  if (!localStorage.getItem(STORAGE_KEYS.MATERIALS)) localStorage.setItem(STORAGE_KEYS.MATERIALS, JSON.stringify(MOCK_MATERIALS));
  if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify({ strictMode: true, allowRetakes: false, maintenanceMode: false }));
  }
};

initDB();

export const dbService = {
  // --- USER METHODS ---
  getUsers: (): User[] => {
      try {
          const u = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
          return Array.isArray(u) ? u : [];
      } catch (e) { return []; }
  },
  
  getUserByEmail: (email: string): User | undefined => dbService.getUsers().find((u) => u.email.toLowerCase() === email.toLowerCase()),
  
  getUserByRollNo: (rollNo: string): User | undefined => dbService.getUsers().find((u) => u.rollNo === rollNo),

  createUser: (userData: Partial<User>): User => {
    const users = dbService.getUsers();
    const newUser: User = {
      id: userData.rollNo || Math.random().toString(36).substr(2, 9),
      name: userData.name!,
      email: userData.email!,
      rollNo: userData.rollNo,
      department: userData.department,
      year: userData.year,
      phoneNumber: userData.phoneNumber,
      password: userData.password,
      role: UserRole.STUDENT,
      currentLevel: 1,
      badges: [],
      isBlocked: false,
      streak: 0,
      lastLoginDate: ''
    };
    users.push(newUser);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    dbService.logActivity('System', 'Register', `New student registered: ${newUser.name}`);
    return newUser;
  },

  updateUser: (user: User) => {
      const users = dbService.getUsers();
      const index = users.findIndex(u => u.id === user.id);
      if(index !== -1) {
          users[index] = user;
          localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
          const session = dbService.getCurrentUser();
          if(session && session.id === user.id) {
              localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user));
          }
      }
  },

  updateUserLevel: (userId: string, newLevel: number, badge?: string) => {
    const users = dbService.getUsers();
    const updatedUsers = users.map(user => {
      if (user.id === userId) {
        const badges = user.badges || [];
        if (badge && !badges.includes(badge)) badges.push(badge);
        return { ...user, currentLevel: Math.max(user.currentLevel, newLevel), badges };
      }
      return user;
    });
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updatedUsers));
  },

  blockUser: (userId: string, isBlocked: boolean) => {
     const users = dbService.getUsers();
     const updatedUsers = users.map(u => u.id === userId ? { ...u, isBlocked } : u);
     localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updatedUsers));
     dbService.logActivity('Admin', 'Block User', `User ${userId} blocked status: ${isBlocked}`);
  },

  resetUserProgress: (userId: string) => {
    const users = dbService.getUsers();
    const updatedUsers = users.map(u => u.id === userId ? { ...u, currentLevel: 1, badges: [] } : u);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updatedUsers));

    const attempts = dbService.getAttempts();
    const filteredAttempts = attempts.filter(a => a.userId !== userId);
    localStorage.setItem(STORAGE_KEYS.ATTEMPTS, JSON.stringify(filteredAttempts));
    dbService.logActivity('Admin', 'Reset Progress', `Reset progress for user ${userId}`);
  },

  // --- LEVEL METHODS ---
  getLevels: (): Level[] => {
      try {
          const l = JSON.parse(localStorage.getItem(STORAGE_KEYS.LEVELS) || '[]');
          return Array.isArray(l) ? l : [];
      } catch(e) { return []; }
  },
  
  getLevelById: (id: number): Level | undefined => dbService.getLevels().find((l) => l.id === id),

  saveLevel: (level: Level) => {
    const levels = dbService.getLevels();
    const index = levels.findIndex(l => l.id === level.id);
    if (index >= 0) levels[index] = level;
    else levels.push(level);
    localStorage.setItem(STORAGE_KEYS.LEVELS, JSON.stringify(levels));
    dbService.logActivity('Admin', 'Save Level', `Saved level: ${level.title}`);
  },

  deleteLevel: (id: number) => {
    const levels = dbService.getLevels().filter(l => l.id !== id);
    localStorage.setItem(STORAGE_KEYS.LEVELS, JSON.stringify(levels));
    dbService.logActivity('Admin', 'Delete Level', `Deleted level ID: ${id}`);
  },

  // --- ATTEMPT METHODS ---
  saveAttempt: (attempt: Attempt) => {
    const attempts = dbService.getAttempts();
    attempts.push(attempt);
    localStorage.setItem(STORAGE_KEYS.ATTEMPTS, JSON.stringify(attempts));
  },

  getAttempts: (): Attempt[] => {
      try {
          const a = JSON.parse(localStorage.getItem(STORAGE_KEYS.ATTEMPTS) || '[]');
          return Array.isArray(a) ? a : [];
      } catch(e) { return []; }
  },
  
  getAttemptsByUser: (userId: string): Attempt[] => dbService.getAttempts().filter((a) => a.userId === userId),

  // --- ATTENDANCE METHODS ---
  getSessions: (): AttendanceSession[] => {
      try {
          const s = JSON.parse(localStorage.getItem(STORAGE_KEYS.ATTENDANCE_SESSIONS) || '[]');
          return Array.isArray(s) ? s : [];
      } catch (e) { return []; }
  },
  
  createSession: (name: string): AttendanceSession => {
    const sessions = dbService.getSessions();
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const newSession: AttendanceSession = {
      id: Date.now().toString(),
      name, date: new Date().toISOString(), otp, isActive: true, createdAt: new Date().toISOString()
    };
    sessions.push(newSession);
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE_SESSIONS, JSON.stringify(sessions));
    dbService.logActivity('Admin', 'Create Session', `Created attendance session: ${name}`);
    return newSession;
  },

  toggleSessionStatus: (id: string, isActive: boolean) => {
    const sessions = dbService.getSessions().map(s => s.id === id ? { ...s, isActive } : s);
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE_SESSIONS, JSON.stringify(sessions));
  },

  updateSession: (id: string, name: string) => {
      const sessions = dbService.getSessions().map(s => s.id === id ? { ...s, name } : s);
      localStorage.setItem(STORAGE_KEYS.ATTENDANCE_SESSIONS, JSON.stringify(sessions));
  },

  deleteSession: (id: string) => {
      const sessions = dbService.getSessions().filter(s => s.id !== id);
      localStorage.setItem(STORAGE_KEYS.ATTENDANCE_SESSIONS, JSON.stringify(sessions));
      // Optionally cleanup records, but keeping them for history is usually better
      dbService.logActivity('Admin', 'Delete Session', `Deleted session ID: ${id}`);
  },

  getAttendanceRecords: (): AttendanceRecord[] => {
      try {
          const r = JSON.parse(localStorage.getItem(STORAGE_KEYS.ATTENDANCE_RECORDS) || '[]');
          return Array.isArray(r) ? r : [];
      } catch (e) { return []; }
  },

  markAttendance: (userId: string, otp: string): { success: boolean, message: string } => {
    const sessions = dbService.getSessions();
    const activeSession = sessions.find(s => s.isActive && s.otp === otp);
    if (!activeSession) return { success: false, message: 'Invalid or Expired OTP' };

    const records = dbService.getAttendanceRecords();
    if (records.find(r => r.sessionId === activeSession.id && r.userId === userId)) {
      return { success: false, message: 'Attendance already marked.' };
    }

    const newRecord: AttendanceRecord = { id: Date.now().toString(), sessionId: activeSession.id, userId, timestamp: new Date().toISOString() };
    records.push(newRecord);
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE_RECORDS, JSON.stringify(records));
    return { success: true, message: `Present marked for: ${activeSession.name}` };
  },

  adminMarkAttendance: (sessionId: string, userId: string): { success: boolean, message: string } => {
      const records = dbService.getAttendanceRecords();
      if (records.find(r => r.sessionId === sessionId && r.userId === userId)) {
          return { success: false, message: 'Student already marked present.' };
      }
      const newRecord: AttendanceRecord = { id: Date.now().toString(), sessionId, userId, timestamp: new Date().toISOString() };
      records.push(newRecord);
      localStorage.setItem(STORAGE_KEYS.ATTENDANCE_RECORDS, JSON.stringify(records));
      return { success: true, message: 'Student marked present manually.' };
  },

  getUserAttendanceStats: (userId: string) => {
    const records = dbService.getAttendanceRecords().filter(r => r.userId === userId);
    const sessions = dbService.getSessions();
    const totalSessions = sessions.length;
    
    const attendedSessions = records.map(r => {
      const s = sessions.find(ses => ses.id === r.sessionId);
      return { eventName: s?.name || 'Unknown', date: s?.date || r.timestamp, timestamp: r.timestamp };
    }).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return { attendedCount: records.length, totalEvents: totalSessions, percentage: totalSessions > 0 ? Math.round((records.length / totalSessions) * 100) : 0, history: attendedSessions };
  },

  // --- ANNOUNCEMENT & MATERIALS & LEADERBOARD ---
  getAnnouncements: (): Announcement[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.ANNOUNCEMENTS) || '[]'),
  
  createAnnouncement: (ann: Announcement) => {
      const anns = dbService.getAnnouncements();
      anns.unshift(ann);
      localStorage.setItem(STORAGE_KEYS.ANNOUNCEMENTS, JSON.stringify(anns));
      dbService.logActivity('Admin', 'Post Announcement', ann.title);
  },
  
  deleteAnnouncement: (id: string) => {
      const anns = dbService.getAnnouncements().filter(a => a.id !== id);
      localStorage.setItem(STORAGE_KEYS.ANNOUNCEMENTS, JSON.stringify(anns));
  },

  getMaterials: (): StudyMaterial[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.MATERIALS) || '[]'),
  
  addMaterial: (material: StudyMaterial) => {
      const mats = dbService.getMaterials();
      mats.push(material);
      localStorage.setItem(STORAGE_KEYS.MATERIALS, JSON.stringify(mats));
      dbService.logActivity('Admin', 'Add Material', material.title);
  },

  updateMaterial: (material: StudyMaterial) => {
      const mats = dbService.getMaterials();
      const index = mats.findIndex(m => m.id === material.id);
      if(index !== -1) {
          mats[index] = material;
          localStorage.setItem(STORAGE_KEYS.MATERIALS, JSON.stringify(mats));
      }
  },

  deleteMaterial: (id: string) => {
      const mats = dbService.getMaterials().filter(m => m.id !== id);
      localStorage.setItem(STORAGE_KEYS.MATERIALS, JSON.stringify(mats));
  },

  getLeaderboard: () => {
      const users = dbService.getUsers().filter(u => u.role !== UserRole.ADMIN);
      return users.map(u => {
          const userAttempts = dbService.getAttemptsByUser(u.id);
          const totalScore = userAttempts.reduce((acc, curr) => acc + curr.score, 0);
          return { ...u, totalScore, testsTaken: userAttempts.length };
      }).sort((a,b) => b.totalScore - a.totalScore || b.currentLevel - a.currentLevel);
  },

  // --- NOTIFICATIONS & ADMIN NOTES ---
  getNotifications: (userId: string): Notification[] => {
     const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) || '[]') as Notification[];
     return all.filter(n => n.userId === 'ALL' || n.userId === userId).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },
  
  sendNotification: (userId: string, title: string, message: string) => {
      const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) || '[]') as Notification[];
      all.push({ id: Date.now().toString(), userId, title, message, date: new Date().toISOString(), read: false });
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(all));
  },

  getAdminNotes: (studentId: string): AdminNote[] => {
      const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.ADMIN_NOTES) || '[]') as AdminNote[];
      return all.filter(n => n.studentId === studentId);
  },

  addAdminNote: (studentId: string, adminName: string, note: string) => {
      const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.ADMIN_NOTES) || '[]') as AdminNote[];
      all.push({ id: Date.now().toString(), studentId, adminName, note, date: new Date().toISOString() });
      localStorage.setItem(STORAGE_KEYS.ADMIN_NOTES, JSON.stringify(all));
  },

  // --- NEW FEATURES: LOGS & SETTINGS ---
  getLogs: (): ActivityLog[] => {
      try {
          const logs = JSON.parse(localStorage.getItem(STORAGE_KEYS.LOGS) || '[]');
          return Array.isArray(logs) ? logs : [];
      } catch (e) { return []; }
  },

  logActivity: (adminName: string, action: string, details: string) => {
      const logs = dbService.getLogs();
      logs.unshift({
          id: Date.now().toString(),
          adminName, action, details, timestamp: new Date().toISOString()
      });
      if(logs.length > 500) logs.pop(); // Keep log size manageable
      localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
  },

  getSettings: (): SystemSettings => JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS) || '{"strictMode":true,"allowRetakes":false,"maintenanceMode":false}'),

  updateSettings: (settings: SystemSettings) => {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
      dbService.logActivity('Admin', 'Update Settings', `Updated settings: MaintMode=${settings.maintenanceMode}, Strict=${settings.strictMode}`);
  },

  // --- DB MAINTENANCE ---
  exportDatabase: () => {
      const data = {
          users: localStorage.getItem(STORAGE_KEYS.USERS),
          attempts: localStorage.getItem(STORAGE_KEYS.ATTEMPTS),
          levels: localStorage.getItem(STORAGE_KEYS.LEVELS),
          attSessions: localStorage.getItem(STORAGE_KEYS.ATTENDANCE_SESSIONS),
          attRecords: localStorage.getItem(STORAGE_KEYS.ATTENDANCE_RECORDS),
          announcements: localStorage.getItem(STORAGE_KEYS.ANNOUNCEMENTS),
          materials: localStorage.getItem(STORAGE_KEYS.MATERIALS),
          settings: localStorage.getItem(STORAGE_KEYS.SETTINGS),
          logs: localStorage.getItem(STORAGE_KEYS.LOGS),
          notifications: localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS),
          notes: localStorage.getItem(STORAGE_KEYS.ADMIN_NOTES)
      };
      const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `ccap_db_backup_${new Date().toISOString().slice(0,10)}.json`;
      link.click();
  },

  importDatabase: (jsonString: string) => {
      try {
          const data = JSON.parse(jsonString);
          if (data.users) localStorage.setItem(STORAGE_KEYS.USERS, data.users);
          if (data.attempts) localStorage.setItem(STORAGE_KEYS.ATTEMPTS, data.attempts);
          if (data.levels) localStorage.setItem(STORAGE_KEYS.LEVELS, data.levels);
          if (data.attSessions) localStorage.setItem(STORAGE_KEYS.ATTENDANCE_SESSIONS, data.attSessions);
          if (data.attRecords) localStorage.setItem(STORAGE_KEYS.ATTENDANCE_RECORDS, data.attRecords);
          if (data.announcements) localStorage.setItem(STORAGE_KEYS.ANNOUNCEMENTS, data.announcements);
          if (data.materials) localStorage.setItem(STORAGE_KEYS.MATERIALS, data.materials);
          if (data.settings) localStorage.setItem(STORAGE_KEYS.SETTINGS, data.settings);
          if (data.logs) localStorage.setItem(STORAGE_KEYS.LOGS, data.logs);
          if (data.notifications) localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, data.notifications);
          if (data.notes) localStorage.setItem(STORAGE_KEYS.ADMIN_NOTES, data.notes);
          window.location.reload();
      } catch (e) {
          alert("Invalid Database File");
      }
  },

  // --- LOGIN WITH STREAK ---
  login: (identifier: string, password?: string): User | null => {
    const id = identifier.trim();
    const pass = password?.trim() || '';
    
    // Admin Override (Bypasses Maintenance Mode)
    if (pass.toUpperCase() === 'SERVER' && ADMIN_USERNAMES.includes(id.toUpperCase())) {
      const adminUser: User = { ...INITIAL_ADMIN_TEMPLATE, id: id.toUpperCase(), name: `${id.toUpperCase()} (Admin)` };
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(adminUser));
      return adminUser;
    }

    // Check Maintenance Mode for regular users
    const settings = dbService.getSettings();
    if (settings.maintenanceMode) {
        throw new Error("System is currently under maintenance. Please try again later.");
    }

    const users = dbService.getUsers();
    const userIndex = users.findIndex(u => (u.email.toLowerCase() === id.toLowerCase() || u.rollNo === id) && u.password === pass);
    
    if (userIndex !== -1) {
      const user = users[userIndex];
      if (user.isBlocked) throw new Error("Account is blocked.");
      
      // Update Streak
      const today = new Date().toISOString().slice(0,10);
      const lastLogin = user.lastLoginDate ? user.lastLoginDate.slice(0,10) : '';
      let newStreak = user.streak || 0;

      if (lastLogin !== today) {
         const yesterday = new Date();
         yesterday.setDate(yesterday.getDate() - 1);
         const yesterdayStr = yesterday.toISOString().slice(0,10);
         
         if (lastLogin === yesterdayStr) newStreak++;
         else newStreak = 1;

         user.streak = newStreak;
         user.lastLoginDate = new Date().toISOString();
         users[userIndex] = user;
         localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      }

      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user));
      return user;
    }
    return null;
  },

  logout: () => localStorage.removeItem(STORAGE_KEYS.SESSION),
  getCurrentUser: (): User | null => { const s = localStorage.getItem(STORAGE_KEYS.SESSION); return s ? JSON.parse(s) : null; },
  hardReset: () => { localStorage.clear(); window.location.reload(); }
};
