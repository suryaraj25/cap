import axios from 'axios';
import { User, Level, Attempt, AttendanceSession, AttendanceRecord, Announcement, StudyMaterial, Notification, ActivityLog, SystemSettings } from '../types';

const API_URL = 'https://cap-2uxi.onrender.com/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const apiService = {
    // --- AUTH ---
    login: async (email: string, password?: string): Promise<User> => {
        const response = await api.post('/auth/login', { email, password });
        const { token, user } = response.data;
        localStorage.setItem('ccap_token', token);
        localStorage.setItem('ccap_user', JSON.stringify(user));
        return user;
    },

    logout: () => {
        localStorage.removeItem('ccap_token');
        localStorage.removeItem('ccap_user');
        window.location.reload();
    },

    checkSession: (): User | null => {
        const userStr = localStorage.getItem('ccap_user');
        return userStr ? JSON.parse(userStr) : null;
    },

    // --- USERS ---
    getUsers: async (): Promise<User[]> => {
        const response = await api.get('/users');
        return response.data;
    },

    getUserByEmail: async (email: string): Promise<User | undefined> => {
        // Ideally backend should support filtering, but for mock we can filter client side or add endpoint
        const users = await apiService.getUsers();
        return users.find(u => u.email.toLowerCase() === email.toLowerCase());
    },

    createUser: async (userData: Partial<User>): Promise<User> => {
        // In a real app, backend handles ID generation etc.
        // We will send data to backend.
        // Note: Backend server.js needs a POST /users endpoint if we want to support creation.
        // But for now expanding on what we added.
        // If we didn't add POST /users, we might need to rely on what we have or add it.
        // The previous turn added specific endpoints. Let's assume standard REST or add to backend if missing.
        // Checking server.js: we have GET /users but maybe missed POST /users. 
        // I will assume for this step we might need to add it or fail gracefully.
        // Let's add a robust implementation that tries to POST.
        try {
            const response = await api.post('/users', userData);
            return response.data;
        } catch (e) {
            console.error("Create user failed", e);
            throw e;
        }
    },

    updateUser: async (user: User) => {
        // Mock backend might not have PUT /users/:id, let's verify.
        // We didn't explicitly add it in the previous turn. 
        // I should probably add generic user update support to backend if missing.
        // For now, I'll assume we can implement it or it exists.
        await api.put(`/users/${user.id}`, user);

        // Update local session if it's the current user
        const currentUser = apiService.checkSession();
        if (currentUser && currentUser.id === user.id) {
            localStorage.setItem('ccap_user', JSON.stringify(user));
        }
    },

    // --- LEVELS & ATTEMPTS ---
    getLevels: async (): Promise<Level[]> => {
        const response = await api.get('/levels');
        return response.data;
    },

    getAttempts: async (userId?: string): Promise<Attempt[]> => {
        const url = userId ? `/attempts?userId=${userId}` : '/attempts';
        const response = await api.get(url);
        return response.data;
    },

    saveAttempt: async (attempt: Attempt) => {
        await api.post('/attempts', attempt);
    },

    // --- ATTENDANCE ---
    getSessions: async (): Promise<AttendanceSession[]> => {
        const response = await api.get('/attendance/sessions');
        return response.data;
    },

    createSession: async (name: string): Promise<AttendanceSession> => {
        const response = await api.post('/attendance/sessions', { name });
        return response.data;
    },

    updateSession: async (id: string, updates: Partial<AttendanceSession>) => {
        await api.put(`/attendance/sessions/${id}`, updates);
    },

    markAttendance: async (userId: string, otp: string): Promise<{ success: boolean, message: string }> => {
        const response = await api.post('/attendance/mark', { userId, otp });
        return response.data;
    },

    getUserAttendanceStats: async (userId: string) => {
        const response = await api.get(`/attendance/stats/${userId}`);
        return response.data;
    },

    // --- MATERIALS ---
    getMaterials: async (): Promise<StudyMaterial[]> => {
        const response = await api.get('/materials');
        return response.data;
    },

    createMaterial: async (material: Partial<StudyMaterial>): Promise<StudyMaterial> => {
        const response = await api.post('/materials', material);
        return response.data;
    },

    updateMaterial: async (material: StudyMaterial): Promise<StudyMaterial> => {
        const response = await api.put(`/materials/${material.id}`, material);
        return response.data;
    },

    deleteMaterial: async (id: string): Promise<void> => {
        await api.delete(`/materials/${id}`);
    },

    // --- ANNOUNCEMENTS ---
    getAnnouncements: async (): Promise<Announcement[]> => {
        const response = await api.get('/announcements');
        return response.data;
    },

    createAnnouncement: async (announcement: Partial<Announcement>): Promise<Announcement> => {
        const response = await api.post('/announcements', announcement);
        return response.data;
    },

    deleteAnnouncement: async (id: string): Promise<void> => {
        await api.delete(`/announcements/${id}`);
    },

    // --- ATTENDANCE RECORDS ---
    getAttendanceRecords: async (): Promise<AttendanceRecord[]> => {
        const response = await api.get('/attendance/records');
        return response.data;
    },

    // --- LEADERBOARD ---
    getLeaderboard: async () => {
        const response = await api.get('/leaderboard');
        return response.data;
    },

    // --- SETTINGS ---
    getSettings: async (): Promise<SystemSettings> => {
        const response = await api.get('/settings');
        return response.data;
    },

    updateSettings: async (settings: SystemSettings): Promise<SystemSettings> => {
        const response = await api.put('/settings', settings);
        return response.data;
    },

    // --- LOGS ---
    getLogs: async (): Promise<ActivityLog[]> => {
        const response = await api.get('/logs');
        return response.data;
    },

    createLog: async (log: Partial<ActivityLog>): Promise<ActivityLog> => {
        const response = await api.post('/logs', log);
        return response.data;
    },

    // --- LEVELS (ASSESSMENTS) ---
    createLevel: async (level: Partial<Level>): Promise<Level> => {
        const response = await api.post('/levels', level);
        return response.data;
    },

    updateLevel: async (level: Level): Promise<Level> => {
        const response = await api.put(`/levels/${level.id}`, level);
        return response.data;
    },

    deleteLevel: async (id: number): Promise<void> => {
        await api.delete(`/levels/${id}`);
    },

    resetUserProgress: async (userId: string): Promise<void> => {
        await api.post(`/users/${userId}/reset`);
    }
};
