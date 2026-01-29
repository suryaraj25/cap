
export enum UserRole {
  ADMIN = 'ADMIN',
  STUDENT = 'STUDENT'
}

export enum QuestionType {
  MCQ = 'MCQ'
}

export interface User {
  id: string; // Used as User ID / DB Key
  rollNo?: string; // Specific for students
  email: string;
  name: string;
  password?: string;
  department?: string;
  year?: string; // '1', '2', '3', '4'
  phoneNumber?: string;
  role: UserRole;
  currentLevel: number;
  badges: string[]; // 'GOLD', 'SILVER', 'BRONZE'
  isBlocked: boolean;
  profileImage?: string; // Base64 string
  streak?: number;
  lastLoginDate?: string;
  socialLinks?: {
    github?: string;
    linkedin?: string;
  };
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number; // Index of the correct option
}

export interface Level {
  id: number;
  title: string;
  description: string;
  durationMinutes: number;
  passingScore: number;
  category: string;
  questions: Question[];
  // New Configs
  shuffleQuestions?: boolean;
  enableNegativeMarking?: boolean; // -25% for wrong answer
  showAnswersAfter?: boolean; // Review mode
  startDate?: string; // ISO String
  endDate?: string; // ISO String
}

export interface Attempt {
  id: string;
  userId: string;
  levelId: number;
  score: number;
  passed: boolean;
  timestamp: string;
  attemptNumber: number;
  violations: number;
  answers?: Record<string, number>; // Map of QuestionID -> SelectedOptionIndex
}

export interface AttendanceSession {
  id: string;
  name: string; // Event Name
  date: string;
  otp: string;
  isActive: boolean;
  createdAt: string;
}

export interface AttendanceRecord {
  id: string;
  sessionId: string;
  userId: string;
  timestamp: string;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  date: string;
  priority: 'low' | 'medium' | 'high';
}

export interface Notification {
  id: string;
  userId: string | 'ALL'; // Specific user or broadcast
  title: string;
  message: string;
  date: string;
  read: boolean;
}

export interface AdminNote {
  id: string;
  studentId: string;
  adminName: string;
  note: string;
  date: string;
}

export interface StudyMaterial {
  id: string;
  levelId: number;
  title: string;
  type: 'PDF' | 'VIDEO' | 'LINK';
  url: string;
}

export interface ActivityLog {
  id: string;
  adminName: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface SystemSettings {
  strictMode: boolean;
  allowRetakes: boolean;
  maintenanceMode: boolean;
}
