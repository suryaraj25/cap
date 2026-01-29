
import React, { useState, useRef, useEffect } from 'react';
import { User, Attempt, Level, Question, AttendanceSession, Announcement, StudyMaterial, ActivityLog, SystemSettings } from '../types';
import { apiService } from '../services/apiService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, LineChart, Line } from 'recharts';
import { Users, Search, Lock, Unlock, RotateCcw, Plus, Trash2, Edit, Save, BookOpen, Clock, CheckSquare, FileSpreadsheet, FileText, Download, Printer, FileBarChart, Layers, CalendarCheck, RefreshCw, Eye, CheckCircle, Bell, BarChart2, Upload, Link as LinkIcon, Video, Paperclip, X, Medal, Activity, Sliders, AlertTriangle, FileCheck, ArrowLeft, GraduationCap, Phone, Mail, ChevronLeft, Database, Send, Calendar, StickyNote, XCircle, UserPlus, Filter } from 'lucide-react';
import html2canvas from 'html2canvas';

interface AdminDashboardProps {
    currentUser: User;
    currentView: string;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ currentUser, currentView }) => {
    const [activeTab, setActiveTab] = useState(currentView || 'analytics');

    useEffect(() => {
        if (currentView) setActiveTab(currentView);
    }, [currentView]);

    // Data State
    const [users, setUsers] = useState<User[]>([]);
    const [attempts, setAttempts] = useState<Attempt[]>([]);
    const [levels, setLevels] = useState<Level[]>([]);
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [materials, setMaterials] = useState<StudyMaterial[]>([]);
    const [logs, setLogs] = useState<ActivityLog[]>([]);
    const [settings, setSettings] = useState<SystemSettings>({ strictMode: true, allowRetakes: false, maintenanceMode: false });

    // Initial Fetch
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [u, a, l, an, m, s, lg] = await Promise.all([
                    apiService.getUsers(),
                    apiService.getAttempts(),
                    apiService.getLevels(),
                    apiService.getAnnouncements(),
                    apiService.getMaterials(),
                    apiService.getSettings(),
                    // apiService.getLogs() // Assuming getLogs endpoint exists or we mock it
                    new Promise<ActivityLog[]>(r => r([]))
                ]);
                setUsers(u);
                setAttempts(a);
                setLevels(l);
                setAnnouncements(an);
                setMaterials(m);
                setSettings(s);
                setLogs(lg);
            } catch (e) { console.error(e); }
        };
        fetchData();
    }, []);

    const refreshLogs = async () => {
        // const l = await apiService.getLogs();
        // setLogs(l);
    };

    // Attendance State
    // Attendance State
    const [sessions, setSessions] = useState<AttendanceSession[]>([]);
    const [attendanceRecords, setAttendanceRecords] = useState<any[]>([]);

    useEffect(() => {
        // Fetch attendance data separately or add to main Promise.all
        apiService.getSessions().then(setSessions);
        // apiService.getAttendanceRecords().then(setAttendanceRecords); // If endpoint exists
    }, []);
    const [newEventName, setNewEventName] = useState('');
    const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
    const [editedSessionName, setEditedSessionName] = useState('');
    const [sessionSearch, setSessionSearch] = useState('');
    const [manualRollNo, setManualRollNo] = useState('');
    const [manualSessionId, setManualSessionId] = useState<string | null>(null);

    // Announcement/Notification State
    const [newAnnounce, setNewAnnounce] = useState({ title: '', message: '' });
    const [notifData, setNotifData] = useState({ userId: '', message: '' });

    // Material State
    const [editingMaterial, setEditingMaterial] = useState<StudyMaterial | null>(null);
    const [newMaterial, setNewMaterial] = useState<{ title: string, type: string, levelId: number, url: string }>({
        title: '', type: 'LINK', levelId: 1, url: ''
    });

    // Level Editor State
    const [editingLevel, setEditingLevel] = useState<Level | null>(null);
    const [isNewLevel, setIsNewLevel] = useState(false);
    const [csvFile, setCsvFile] = useState<File | null>(null);

    // User Management State
    const [searchTerm, setSearchTerm] = useState('');
    const [showPasswords, setShowPasswords] = useState(false);
    const [viewStudent, setViewStudent] = useState<User | null>(null);
    const [newAdminNote, setNewAdminNote] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const dbInputRef = useRef<HTMLInputElement>(null);

    // Print/Report State
    const [printMode, setPrintMode] = useState<'NONE' | 'BULK' | 'ATTEMPT' | 'ATT_BULK' | 'ATT_SESSION' | 'STUDENT_FULL' | 'BULK_FULL_HISTORY'>('NONE');
    const [printData, setPrintData] = useState<any>(null); // Can be User[] for Bulk, or Attempt for Attempt or Session

    // Certificate State
    const [certData, setCertData] = useState<{ user: User, levelName: string } | null>(null);
    const certRef = useRef<HTMLDivElement>(null);

    // Filters for Reports
    const [dirFilters, setDirFilters] = useState({ dept: '' });
    const [bulkFilters, setBulkFilters] = useState({ dept: '' });

    // --- ANALYTICS CALCULATIONS ---
    const totalUsers = users.filter(u => u.role !== 'ADMIN').length;
    const totalAttempts = attempts.length;
    const avgScore = totalAttempts > 0 ? Math.round(attempts.reduce((acc, curr) => acc + curr.score, 0) / totalAttempts) : 0;
    const passCount = attempts.filter(a => a.passed).length;
    const failCount = attempts.filter(a => !a.passed).length;
    const levelStats = levels.map(l => {
        const atts = attempts.filter(a => a.levelId === l.id);
        return { name: `Lvl ${l.id}`, attempts: atts.length, avg: atts.length > 0 ? Math.round(atts.reduce((a, c) => a + c.score, 0) / atts.length) : 0 }
    });

    // Dept Comparison
    const getDeptStats = () => {
        const depts = Array.from(new Set(users.filter(u => u.department).map(u => u.department!)));
        return depts.map(d => {
            const deptUsers = users.filter(u => u.department === d).map(u => u.id);
            const deptAttempts = attempts.filter(a => deptUsers.includes(a.userId));
            const avg = deptAttempts.length > 0 ? Math.round(deptAttempts.reduce((acc, curr) => acc + curr.score, 0) / deptAttempts.length) : 0;
            return { name: d, avgScore: avg, count: deptAttempts.length };
        });
    };

    // --- CSV PARSER ---
    const handleCSVQuestionImport = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !editingLevel) return;
        const reader = new FileReader();
        reader.onload = (evt) => {
            const text = evt.target?.result as string;
            const lines = text.split('\n');
            const newQuestions: Question[] = [];

            lines.forEach((line, i) => {
                if (i === 0) return; // Skip header
                const cols = line.split(',');
                if (cols.length >= 6) {
                    newQuestions.push({
                        id: `q-${Date.now()}-${i}`,
                        text: cols[0].replace(/"/g, ''),
                        options: [cols[1], cols[2], cols[3], cols[4]].map(s => s.replace(/"/g, '')),
                        correctAnswer: parseInt(cols[5])
                    });
                }
            });
            setEditingLevel({ ...editingLevel, questions: [...editingLevel.questions, ...newQuestions] });
            alert(`Imported ${newQuestions.length} questions.`);
        };
        reader.readAsText(file);
    };

    // --- NOTIFICATIONS & ACTIONS ---
    const handleSendNotification = () => {
        if (!notifData.userId || !notifData.message) return;
        // TODO: Implement notification endpoint in backend
        console.log('Sending notification:', notifData);
        alert("Notification feature not yet implemented in backend");
        setNotifData({ userId: '', message: '' });
    };

    const handleSaveNote = () => {
        if (!viewStudent || !newAdminNote) return;
        // TODO: Implement admin notes endpoint in backend
        console.log('Saving note for user:', viewStudent.id, newAdminNote);
        alert("Admin notes feature not yet implemented in backend");
        setNewAdminNote('');
    };

    // --- EXPORT HANDLERS ---
    const handleBulkExport = () => {
        let students = users.filter(u => u.role !== 'ADMIN');
        if (bulkFilters.dept) students = students.filter(u => u.department === bulkFilters.dept);
        if (students.length === 0) { alert("No students found for filtering criteria."); return; }
        setPrintData(students);
        setPrintMode('BULK');
    };

    const handleBulkFullHistoryExport = () => {
        let students = users.filter(u => u.role !== 'ADMIN');
        if (bulkFilters.dept) students = students.filter(u => u.department === bulkFilters.dept);
        if (students.length === 0) { alert("No students found for filtering criteria."); return; }

        if (students.length > 50) {
            if (!confirm(`Warning: You are about to generate comprehensive reports for ${students.length} students. This file will be very large. Continue?`)) return;
        }

        setPrintData(students);
        setPrintMode('BULK_FULL_HISTORY');
    };

    const handlePrintAttendanceBulk = () => { setPrintMode('ATT_BULK'); };
    const handlePrintSession = (sessionId: string) => {
        const session = sessions.find(s => s.id === sessionId);
        if (session) { setPrintData(session); setPrintMode('ATT_SESSION'); }
    };
    const handleViewAnswerSheet = (attemptId: string) => {
        const att = attempts.find(a => a.id === attemptId);
        if (att) { setPrintData(att); setPrintMode('ATTEMPT'); }
    };

    const handleDownloadPDF = (filename: string) => {
        const element = document.getElementById('report-printable');
        if (!element) return;
        const opt = { margin: 10, filename: `${filename}.pdf`, image: { type: 'jpeg', quality: 0.98 }, html2canvas: { scale: 2 }, jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' } };
        // @ts-ignore
        if (window.html2pdf) { window.html2pdf().set(opt).from(element).save(); } else { alert("PDF generator is initializing, please try again in a second."); }
    };

    const handleBulkExcelExport = () => {
        let targetUsers = users.filter(u => u.role !== 'ADMIN');
        if (bulkFilters.dept) targetUsers = targetUsers.filter(u => u.department === bulkFilters.dept);
        if (targetUsers.length === 0) { alert("No students found."); return; }
        const headers = ['Student Name', 'Roll No', 'Department', 'Year', 'Phone', 'Assessment Level', 'Score', 'Status', 'Violations', 'Date'];
        let csvContent = headers.join(",") + "\n";
        targetUsers.forEach(user => {
            const userAttempts = attempts.filter(a => a.userId === user.id);
            if (userAttempts.length === 0) {
                csvContent += [`"${user.name}"`, user.rollNo, user.department, user.year, user.phoneNumber || '', "Not Attempted", "0", "N/A", "0", "N/A"].join(",") + "\n";
            } else {
                userAttempts.forEach(att => {
                    csvContent += [`"${user.name}"`, user.rollNo, user.department, user.year, user.phoneNumber || '', `"Level ${att.levelId}"`, att.score, att.passed ? "PASS" : "FAIL", att.violations, `"${new Date(att.timestamp).toLocaleDateString()}"`].join(",") + "\n";
                });
            }
        });
        const fileName = `CCAP_Bulk_Report_${bulkFilters.dept || 'All'}_${new Date().toISOString().slice(0, 10)}.csv`;
        downloadCSV(csvContent, fileName);
    };

    const handleDownloadCert = (user: User, levelName: string) => {
        setCertData({ user, levelName });
        setTimeout(() => {
            if (certRef.current) {
                html2canvas(certRef.current, { scale: 2 }).then(canvas => {
                    const link = document.createElement('a');
                    link.download = `Certificate_${user.name}_${levelName}.png`;
                    link.href = canvas.toDataURL('image/png');
                    link.click();
                    setCertData(null);
                });
            }
        }, 500);
    };

    const handleBulkUserUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async (e) => {
            const content = e.target?.result as string;
            const lines = content.split('\n');
            let successCount = 0; let failCount = 0;
            const startIdx = lines[0].toLowerCase().includes('roll') || lines[0].toLowerCase().includes('name') ? 1 : 0;

            for (let i = startIdx; i < lines.length; i++) {
                const line = lines[i].trim();
                if (!line) continue;
                const parts = line.split(',').map(p => p.trim());
                if (parts.length >= 7) {
                    try {
                        // In real app, API handles dup checks. We just try create.
                        try {
                            await apiService.createUser({ name: parts[0], rollNo: parts[1], department: parts[2], email: parts[3], phoneNumber: parts[4], year: parts[5], password: parts[6] });
                            successCount++;
                        } catch (err) { failCount++; }
                    } catch (err) { failCount++; }
                } else { failCount++; }
            }
            setUsers(await apiService.getUsers());
            alert(`Bulk Import Complete.\nSuccess: ${successCount}\nFailed/Duplicate: ${failCount}`);
            if (fileInputRef.current) fileInputRef.current.value = '';
        };
        reader.readAsText(file);
    };

    const handleDBImport = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        // TODO: Implement database import endpoint
        alert("Database import not yet implemented in backend");
    }

    const toggleBlockUser = async (userId: string, isBlocked: boolean) => {
        // TODO: Implement user block/unblock endpoint
        const user = users.find(u => u.id === userId);
        if (user) {
            user.isBlocked = !isBlocked;
            await apiService.updateUser(user);
            setUsers(await apiService.getUsers());
        }
    };

    // --- ATTENDANCE HANDLERS (ENHANCED) ---
    const handleCreateSession = async () => {
        if (!newEventName) return;
        await apiService.createSession(newEventName);
        setSessions(await apiService.getSessions());
        setNewEventName('');
    };

    const toggleSession = async (id: string, current: boolean) => {
        await apiService.updateSession(id, { isActive: !current });
        setSessions(await apiService.getSessions());
    };

    const deleteSession = async (id: string) => {
        if (confirm('Are you sure? This will delete the session history for stats.')) {
            // TODO: Implement delete session endpoint
            console.log('Deleting session:', id);
            alert("Delete session not yet implemented in backend");
        }
    };

    const updateSessionName = async (id: string) => {
        if (!editedSessionName) return;
        await apiService.updateSession(id, { name: editedSessionName });
        setSessions(await apiService.getSessions());
        setEditingSessionId(null);
    };

    const handleManualMarkAttendance = async () => {
        if (!manualRollNo || !manualSessionId) return;
        const allUsers = await apiService.getUsers();
        const user = allUsers.find(u => u.rollNo === manualRollNo);
        if (!user) { alert("Student not found!"); return; }
        // TODO: Admin mark attendance endpoint
        console.log('Manually marking attendance for', user.id, manualSessionId);
        alert("Manual attendance marking not yet implemented in backend");
        setManualRollNo('');
        setManualSessionId(null);
    };

    const downloadSessionCSV = (sessionId: string, sessionName: string) => {
        const records = attendanceRecords.filter(r => r.sessionId === sessionId);
        const rows = records.map(r => {
            const u = users.find(user => user.id === r.userId);
            return [u?.rollNo, `"${u?.name}"`, u?.department, new Date(r.timestamp).toLocaleString()];
        });
        const header = ['Roll No', 'Name', 'Department', 'Time'];
        const csv = [header.join(','), ...rows.map(r => r.join(','))].join('\n');
        downloadCSV(csv, `Attendance_${sessionName}_${new Date().toISOString().slice(0, 10)}.csv`);
    };

    const handlePostAnnouncement = async () => {
        if (!newAnnounce.title || !newAnnounce.message) return;
        await apiService.createAnnouncement({
            title: newAnnounce.title,
            message: newAnnounce.message,
            priority: 'medium'
        });
        setAnnouncements(await apiService.getAnnouncements());
        setNewAnnounce({ title: '', message: '' });
    };

    const deleteAnnouncement = async (id: string) => {
        await apiService.deleteAnnouncement(id);
        setAnnouncements(await apiService.getAnnouncements());
    };

    const handleAddMaterial = async () => {
        if (!newMaterial.title || !newMaterial.url) { alert("Please fill Title and URL."); return; }
        await apiService.createMaterial({
            levelId: Number(newMaterial.levelId),
            title: newMaterial.title,
            type: newMaterial.type as any,
            url: newMaterial.url
        });
        setMaterials(await apiService.getMaterials());
        setNewMaterial({ type: 'LINK', levelId: 1, title: '', url: '' });
    };

    const handleUpdateMaterial = async () => {
        if (!editingMaterial) return;
        await apiService.updateMaterial(editingMaterial);
        setMaterials(await apiService.getMaterials());
        setEditingMaterial(null);
    };

    const handleDeleteMaterial = async (id: string) => {
        if (confirm('Delete this material?')) {
            await apiService.deleteMaterial(id);
            setMaterials(await apiService.getMaterials());
        }
    };

    const toggleSetting = async (key: keyof SystemSettings) => {
        const newSettings = { ...settings, [key]: !settings[key] };
        setSettings(newSettings);
        await apiService.updateSettings(newSettings);
    };

    const downloadCSV = (content: string, filename: string) => {
        const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const exportQuestions = () => {
        const header = ['Level', 'Category', 'Question ID', 'Question Text', 'Option 1', 'Option 2', 'Option 3', 'Option 4', 'Correct Answer Index'];
        const rows = levels.flatMap(lvl => lvl.questions.map(q => [`"${lvl.title}"`, `"${lvl.category}"`, q.id, `"${q.text.replace(/"/g, '""')}"`, `"${q.options[0]}"`, `"${q.options[1]}"`, `"${q.options[2] || ''}"`, `"${q.options[3] || ''}"`, q.correctAnswer]));
        downloadCSV([header, ...rows].map(e => e.join(",")).join("\n"), 'ccap_questions.csv');
    };

    const exportStudents = () => {
        const header = ['Roll No', 'Name', 'Email', 'Dept', 'Current Level', 'Status'];
        const rows = users.filter(u => u.role !== 'ADMIN').map(u => [u.rollNo, `"${u.name}"`, u.email, u.department, u.currentLevel, u.isBlocked ? 'Blocked' : 'Active']);
        downloadCSV([header, ...rows].map(e => e.join(",")).join("\n"), 'ccap_students.csv');
    };

    const exportResults = () => {
        const header = ['Attempt ID', 'Student', 'Level', 'Score', 'Passed', 'Date'];
        const rows = attempts.map(a => { const u = users.find(x => x.id === a.userId); return [a.id, `"${u?.name}"`, a.levelId, a.score, a.passed, `"${a.timestamp}"`]; });
        downloadCSV([header, ...rows].map(e => e.join(",")).join("\n"), 'ccap_results.csv');
    };

    const inputClass = "w-full px-4 py-2 border border-slate-200 rounded-lg bg-slate-50 text-slate-900 focus:bg-white focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all";

    // Reusable Report Header Component
    const ReportHeader = () => (
        <div className="flex flex-col items-center justify-center mb-8 pb-6 border-b-4 border-double border-slate-900">
            <div className="text-center">
                <h1 className="text-3xl font-extrabold uppercase text-slate-900 tracking-wide font-serif mb-2">Bannari Amman Institute of Technology</h1>
                <h2 className="text-xl font-bold text-violet-900 tracking-widest uppercase">Code Circle Club</h2>
            </div>
            <div className="w-32 h-1 bg-yellow-500 my-4"></div>
            <div className="bg-slate-900 text-white px-6 py-1 rounded-full text-sm font-bold tracking-[0.2em] uppercase">
                C-CAP Report
            </div>
        </div>
    );

    const PreviewHeader = ({ title, filename }: { title: string, filename: string }) => (
        <div className="no-print sticky top-0 left-0 w-full bg-slate-900 text-white p-4 flex justify-between items-center shadow-lg z-50">
            <div className="flex items-center gap-4">
                <button onClick={() => setPrintMode('NONE')} className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors font-medium"><ArrowLeft size={20} /> Exit Preview</button>
                <div className="h-6 w-px bg-slate-700 mx-2"></div>
                <h2 className="font-bold text-lg">{title}</h2>
            </div>
            <div className="flex items-center gap-3">
                <button onClick={() => window.print()} className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 border border-slate-600"><Printer size={18} /> Print (Ctrl+P)</button>
                <button onClick={() => handleDownloadPDF(filename)} className="bg-violet-600 hover:bg-violet-500 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg shadow-violet-900/50"><Download size={18} /> Download PDF</button>
            </div>
        </div>
    );

    // Helper to Render Full Student Data
    const renderStudentFullContent = (u: User, idx: number) => {
        const uAttempts = attempts.filter(a => a.userId === u.id);
        const uRecords = attendanceRecords.filter(r => r.userId === u.id);
        const totalSessions = sessions.length;
        const uAttStats = {
            attendedCount: uRecords.length,
            totalEvents: totalSessions,
            percentage: totalSessions > 0 ? Math.round((uRecords.length / totalSessions) * 100) : 0,
            history: uRecords.map(r => {
                const sess = sessions.find(s => s.id === r.sessionId);
                return { eventName: sess?.name || 'Unknown', timestamp: r.timestamp };
            })
        };

        return (
            <div key={u.id} className="mb-12 border-b-8 border-slate-800 pb-12 page-break">
                <ReportHeader />
                <div className="bg-slate-50 p-4 border border-slate-200 mb-8 rounded flex justify-between items-center">
                    <h1 className="text-2xl font-bold uppercase text-slate-800">Student Report #{idx + 1}</h1>
                    <span className="text-xs text-slate-500">Generated: {new Date().toLocaleDateString()}</span>
                </div>

                {/* SECTION 1: PROFILE SUMMARY */}
                <div className="mb-8 border-b pb-8">
                    <h2 className="text-xl font-bold uppercase text-slate-800 mb-6 border-l-4 border-violet-600 pl-4">1. Student Profile</h2>
                    <div className="grid grid-cols-2 gap-x-12 gap-y-4">
                        <div className="flex justify-between border-b border-dashed border-slate-200 pb-2"><span className="text-slate-500 font-medium">Full Name</span><span className="font-bold text-slate-900">{u.name}</span></div>
                        <div className="flex justify-between border-b border-dashed border-slate-200 pb-2"><span className="text-slate-500 font-medium">Roll Number</span><span className="font-bold text-slate-900">{u.rollNo}</span></div>
                        <div className="flex justify-between border-b border-dashed border-slate-200 pb-2"><span className="text-slate-500 font-medium">Department</span><span className="font-bold text-slate-900">{u.department}</span></div>
                        <div className="flex justify-between border-b border-dashed border-slate-200 pb-2"><span className="text-slate-500 font-medium">Current Level</span><span className="font-bold text-violet-600">Level {u.currentLevel}</span></div>
                        <div className="flex justify-between border-b border-dashed border-slate-200 pb-2"><span className="text-slate-500 font-medium">Email</span><span className="font-bold text-slate-900">{u.email}</span></div>
                        <div className="flex justify-between border-b border-dashed border-slate-200 pb-2"><span className="text-slate-500 font-medium">Phone</span><span className="font-bold text-slate-900">{u.phoneNumber}</span></div>
                    </div>
                </div>

                {/* SECTION 2: ATTENDANCE */}
                <div className="mb-8 border-b pb-8">
                    <h2 className="text-xl font-bold uppercase text-slate-800 mb-6 border-l-4 border-violet-600 pl-4">2. Attendance Record</h2>
                    <div className="flex gap-8 mb-6">
                        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-center w-32">
                            <div className="text-2xl font-bold text-slate-900">{uAttStats.percentage}%</div>
                            <div className="text-xs text-slate-500 uppercase font-bold">Attendance</div>
                        </div>
                        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-center w-32">
                            <div className="text-2xl font-bold text-slate-900">{uAttStats.attendedCount}</div>
                            <div className="text-xs text-slate-500 uppercase font-bold">Sessions</div>
                        </div>
                    </div>
                    {uAttStats.history.length > 0 ? (
                        <table className="w-full text-sm border-collapse border border-slate-200">
                            <thead><tr className="bg-slate-100"><th className="p-2 border border-slate-200 text-left">Date</th><th className="p-2 border border-slate-200 text-left">Event Name</th><th className="p-2 border border-slate-200 text-left">Status</th></tr></thead>
                            <tbody>
                                {uAttStats.history.map((h, i) => (
                                    <tr key={i}><td className="p-2 border border-slate-200">{new Date(h.timestamp).toLocaleDateString()}</td><td className="p-2 border border-slate-200">{h.eventName}</td><td className="p-2 border border-slate-200 text-green-600 font-bold">Present</td></tr>
                                ))}
                            </tbody>
                        </table>
                    ) : <p className="italic text-slate-500">No attendance records found.</p>}
                </div>

                {/* SECTION 3: ASSESSMENT SUMMARY */}
                <div className="mb-8 page-break">
                    <h2 className="text-xl font-bold uppercase text-slate-800 mb-6 border-l-4 border-violet-600 pl-4">3. Assessment Summary</h2>
                    <table className="w-full text-sm border-collapse border border-slate-200 mb-4">
                        <thead><tr className="bg-slate-100"><th className="p-2 border border-slate-200 text-left">Date</th><th className="p-2 border border-slate-200 text-left">Level</th><th className="p-2 border border-slate-200 text-left">Score</th><th className="p-2 border border-slate-200 text-left">Result</th><th className="p-2 border border-slate-200 text-left">Violations</th></tr></thead>
                        <tbody>
                            {uAttempts.map(att => (
                                <tr key={att.id}>
                                    <td className="p-2 border border-slate-200">{new Date(att.timestamp).toLocaleString()}</td>
                                    <td className="p-2 border border-slate-200 font-bold">Level {att.levelId}</td>
                                    <td className="p-2 border border-slate-200">{att.score}%</td>
                                    <td className="p-2 border border-slate-200"><span className={att.passed ? 'text-green-600 font-bold' : 'text-red-600 font-bold'}>{att.passed ? 'PASS' : 'FAIL'}</span></td>
                                    <td className="p-2 border border-slate-200">{att.violations}</td>
                                </tr>
                            ))}
                            {uAttempts.length === 0 && <tr><td colSpan={5} className="p-4 text-center italic text-slate-500">No assessments taken.</td></tr>}
                        </tbody>
                    </table>
                </div>

                {/* SECTION 4: DETAILED ATTEMPT LOGS (ANSWER SHEETS) */}
                {uAttempts.length > 0 && (
                    <div>
                        <h2 className="text-xl font-bold uppercase text-slate-800 mb-8 border-l-4 border-violet-600 pl-4">4. Detailed Response Sheets</h2>
                        {uAttempts.map((att, index) => {
                            const level = levels.find(l => l.id === att.levelId);
                            return (
                                <div key={att.id} className="mb-12 border-b-4 border-slate-100 pb-8 page-break">
                                    <div className="bg-slate-800 text-white p-4 rounded-t-lg flex justify-between items-center">
                                        <span className="font-bold">Attempt #{uAttempts.length - index} • Level {att.levelId}</span>
                                        <span className="text-sm opacity-75">{new Date(att.timestamp).toLocaleString()}</span>
                                    </div>
                                    <div className="bg-slate-50 border-x border-slate-200 p-4 flex justify-between items-center mb-4">
                                        <div>
                                            <span className="text-xs font-bold text-slate-500 uppercase block">Score</span>
                                            <span className={`text-2xl font-black ${att.passed ? 'text-green-600' : 'text-red-600'}`}>{att.score}%</span>
                                        </div>
                                        <div>
                                            <span className="text-xs font-bold text-slate-500 uppercase block">Result</span>
                                            <span className={`font-bold px-3 py-1 rounded text-white text-xs ${att.passed ? 'bg-green-600' : 'bg-red-600'}`}>{att.passed ? 'PASSED' : 'FAILED'}</span>
                                        </div>
                                        <div>
                                            <span className="text-xs font-bold text-slate-500 uppercase block">Violations</span>
                                            <span className="font-bold text-slate-800">{att.violations}</span>
                                        </div>
                                    </div>

                                    {/* Questions Render */}
                                    <div className="space-y-4">
                                        {level?.questions.map((q, qIdx) => {
                                            const userAns = att.answers?.[q.id];
                                            const isCorrect = userAns === q.correctAnswer;
                                            return (
                                                <div key={q.id} className={`p-4 border rounded-lg ${isCorrect ? 'bg-green-50/50 border-green-100' : 'bg-red-50/50 border-red-100'}`}>
                                                    <div className="flex gap-3 mb-2">
                                                        <span className="font-bold text-slate-500 text-xs">Q{qIdx + 1}</span>
                                                        <p className="text-sm font-bold text-slate-800">{q.text}</p>
                                                    </div>
                                                    <div className="pl-6 space-y-1">
                                                        {q.options.map((opt, oIdx) => {
                                                            const isSelected = userAns === oIdx;
                                                            const isRight = q.correctAnswer === oIdx;
                                                            let style = "text-xs p-1 rounded text-slate-500";
                                                            if (isRight) style = "text-xs p-1 rounded bg-green-200 text-green-800 font-bold";
                                                            else if (isSelected) style = "text-xs p-1 rounded bg-red-200 text-red-800 font-bold line-through";

                                                            return (
                                                                <div key={oIdx} className={style}>
                                                                    {String.fromCharCode(65 + oIdx)}. {opt} {isSelected && '(You)'} {isRight && '✓'}
                                                                </div>
                                                            )
                                                        })}
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>
        );
    };

    // --- REPORT PREVIEW COMPONENTS ---
    if (printMode !== 'NONE') {
        // 1. SINGLE STUDENT FULL REPORT
        if (printMode === 'STUDENT_FULL' && printData) {
            return (
                <div className="min-h-screen bg-slate-100 flex flex-col">
                    <PreviewHeader title={`Full Student Report: ${printData.name}`} filename={`Full_Report_${printData.rollNo}_${new Date().toISOString().slice(0, 10)}`} />
                    <div id="report-printable" className="p-12 mx-auto w-full max-w-[1000px] bg-white my-8 shadow-xl print:shadow-none print:m-0">
                        {renderStudentFullContent(printData, 0)}
                        <div className="text-center text-xs text-slate-400 mt-8">Generated by C-CAP Assessment Portal</div>
                    </div>
                </div>
            )
        }

        // 2. BULK FULL HISTORY REPORT (ALL STUDENTS)
        if (printMode === 'BULK_FULL_HISTORY' && printData) {
            const targetUsers = printData as User[];
            return (
                <div className="min-h-screen bg-slate-100 flex flex-col">
                    <PreviewHeader title={`Batch History Report (${targetUsers.length} Students)`} filename={`Batch_History_${bulkFilters.dept || 'All'}_${new Date().toISOString().slice(0, 10)}`} />
                    <div id="report-printable" className="p-12 mx-auto w-full max-w-[1000px] bg-white my-8 shadow-xl print:shadow-none print:m-0">
                        {targetUsers.map((u, i) => renderStudentFullContent(u, i))}
                        <div className="text-center text-xs text-slate-400 mt-8 page-break">End of Batch Report • Generated by C-CAP Assessment Portal</div>
                    </div>
                </div>
            )
        }

        // 3. BULK SUMMARY (TABLE ONLY)
        if (printMode === 'BULK' && printData) {
            return (
                <div className="min-h-screen bg-slate-100 flex flex-col">
                    <PreviewHeader title="Bulk Report Preview" filename="CCAP_Bulk_Report" />
                    <div id="report-printable" className="p-12 mx-auto w-full max-w-[1000px] bg-white my-8 shadow-xl print:shadow-none">
                        <ReportHeader />
                        <h2 className="text-xl font-bold text-center mb-8 uppercase underline decoration-2 underline-offset-4 decoration-slate-300">Department Performance Report</h2>
                        {printData.map((u: User) => (
                            <div key={u.id} className="mb-8 border-b pb-8 page-break">
                                <div className="flex justify-between items-end mb-4">
                                    <div><h1 className="font-bold text-xl text-slate-800">{u.name}</h1><p className="font-mono text-sm text-slate-500">{u.rollNo} • {u.department}</p></div>
                                    <div className="text-right"><span className="bg-slate-100 text-slate-600 px-3 py-1 rounded font-bold text-xs">Level {u.currentLevel}</span></div>
                                </div>
                                <table className="w-full mt-4 text-sm border-collapse border border-slate-300">
                                    <thead><tr className="bg-slate-100 text-left"><th className="p-2 border border-slate-300">Level</th><th className="p-2 border border-slate-300">Score</th><th className="p-2 border border-slate-300">Result</th><th className="p-2 border border-slate-300">Date</th></tr></thead>
                                    <tbody>{attempts.filter(a => a.userId === u.id).length > 0 ? attempts.filter(a => a.userId === u.id).map(a => (<tr key={a.id}><td className="p-2 border border-slate-300">Level {a.levelId}</td><td className="p-2 border border-slate-300 font-mono">{a.score}%</td><td className="p-2 border border-slate-300"><span className={a.passed ? 'text-green-700 font-bold' : 'text-red-700 font-bold'}>{a.passed ? 'PASS' : 'FAIL'}</span></td><td className="p-2 border border-slate-300">{new Date(a.timestamp).toLocaleDateString()}</td></tr>)) : <tr><td colSpan={4} className="p-2 text-center text-slate-400 italic">No attempts recorded</td></tr>}</tbody>
                                </table>
                            </div>
                        ))}
                    </div>
                </div>
            );
        }
        if (printMode === 'ATTEMPT' && printData) {
            const att = printData as Attempt; const level = levels.find(l => l.id === att.levelId); const user = users.find(u => u.id === att.userId);
            return (
                <div className="min-h-screen bg-slate-100 flex flex-col">
                    <PreviewHeader title="Answer Sheet Preview" filename={`AnswerSheet_${user?.rollNo}_Level${level?.id}`} />
                    <div id="report-printable" className="p-12 mx-auto w-full max-w-[900px] bg-white my-8 shadow-xl print:shadow-none print:m-0">
                        <ReportHeader />
                        <div className="bg-slate-50 border border-slate-200 p-6 rounded-xl mb-8 flex justify-between items-center">
                            <div><p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Student Details</p><h1 className="text-2xl font-bold text-slate-900">{user?.name}</h1><p className="font-mono text-sm text-slate-600">{user?.rollNo} | {user?.department}</p></div>
                            <div className="text-right"><p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Assessment Result</p><div className="flex items-center justify-end gap-3"><span className={`text-3xl font-black ${att.passed ? 'text-green-600' : 'text-red-600'}`}>{att.score}%</span><span className={`px-3 py-1 rounded text-white font-bold text-sm ${att.passed ? 'bg-green-600' : 'bg-red-600'}`}>{att.passed ? 'PASS' : 'FAIL'}</span></div><p className="text-xs text-slate-500 mt-1">{level?.title}</p></div>
                        </div>
                        <div className="grid grid-cols-4 gap-4 mb-8 text-center">
                            <div className="p-3 bg-white border border-slate-100 rounded-lg shadow-sm"><p className="text-[10px] uppercase font-bold text-slate-400">Date</p><p className="font-bold text-slate-700">{new Date(att.timestamp).toLocaleDateString()}</p></div>
                            <div className="p-3 bg-white border border-slate-100 rounded-lg shadow-sm"><p className="text-[10px] uppercase font-bold text-slate-400">Time</p><p className="font-bold text-slate-700">{new Date(att.timestamp).toLocaleTimeString()}</p></div>
                            <div className="p-3 bg-white border border-slate-100 rounded-lg shadow-sm"><p className="text-[10px] uppercase font-bold text-slate-400">Attempt</p><p className="font-bold text-slate-700">#{att.attemptNumber}</p></div>
                            <div className="p-3 bg-white border border-slate-100 rounded-lg shadow-sm"><p className="text-[10px] uppercase font-bold text-slate-400">Violations</p><p className={`font-bold ${att.violations > 0 ? 'text-red-600' : 'text-green-600'}`}>{att.violations}</p></div>
                        </div>
                        <h3 className="font-bold text-lg text-slate-800 mb-4 border-b pb-2">Detailed Response Sheet</h3>
                        <div className="space-y-6">{level?.questions.map((q, idx) => { const userAnsIdx = att.answers?.[q.id]; const isCorrect = userAnsIdx === q.correctAnswer; const isSkipped = userAnsIdx === undefined; return (<div key={q.id} className="p-5 rounded-lg border-2 break-inside-avoid print:break-inside-avoid bg-white border-slate-100"><div className="flex gap-3 mb-3"><div className={`w-8 h-8 flex-shrink-0 flex items-center justify-center rounded-full font-bold text-white ${isCorrect ? 'bg-green-600' : isSkipped ? 'bg-yellow-500' : 'bg-red-600'}`}>{isCorrect ? <CheckCircle size={18} /> : isSkipped ? '?' : <XCircle size={18} />}</div><div className="flex-1"><div className="flex justify-between"><span className="font-bold text-slate-500 text-sm">Question {idx + 1}</span><span className={`text-xs font-bold uppercase ${isCorrect ? 'text-green-600' : 'text-red-600'}`}>{isCorrect ? 'Correct (+1)' : isSkipped ? 'Skipped' : level.enableNegativeMarking ? 'Incorrect (-0.25)' : 'Incorrect'}</span></div><p className="font-medium text-slate-900 mt-1 text-lg">{q.text}</p></div></div><div className="pl-11 space-y-2">{q.options.map((opt, oIdx) => { const isSelected = userAnsIdx === oIdx; const isRightOption = q.correctAnswer === oIdx; let optionClass = "border-slate-200 bg-slate-50 text-slate-600"; if (isRightOption) optionClass = "border-green-300 bg-green-50 text-green-900 font-bold"; else if (isSelected && !isRightOption) optionClass = "border-red-300 bg-red-50 text-red-900 font-bold"; else if (isSelected && isRightOption) optionClass = "border-green-300 bg-green-100 text-green-900 font-bold"; return (<div key={oIdx} className={`p-3 rounded border flex justify-between items-center text-sm ${optionClass}`}><div className="flex gap-3"><span className="font-mono text-xs opacity-50">{String.fromCharCode(65 + oIdx)}.</span><span>{opt}</span></div><div className="flex gap-2">{isSelected && <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-800 text-white">Your Answer</span>}{isRightOption && <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-green-600 text-white">Correct Answer</span>}</div></div>); })}</div></div>) })}</div>
                    </div>
                </div>
            );
        }
        if (printMode === 'ATT_BULK') { return <div className="min-h-screen bg-slate-100 flex flex-col"><PreviewHeader title="Attendance Report" filename="AttReport" /><div id="report-printable" className="p-12 mx-auto max-w-[1000px] bg-white my-8 shadow-xl print:shadow-none"><ReportHeader /><h1 className="text-xl font-bold mb-6 text-center uppercase tracking-widest text-slate-800">Overall Attendance Report</h1><table className="w-full text-sm border-collapse border border-slate-300"><thead><tr className="bg-slate-800 text-white"><th className="p-3 border border-slate-700">Roll No</th><th className="p-3 border border-slate-700">Name</th><th className="p-3 border border-slate-700">Dept</th><th className="p-3 border border-slate-700">%</th></tr></thead><tbody>{users.filter(u => u.role !== 'ADMIN').map(u => { const uRecs = attendanceRecords.filter(r => r.userId === u.id); const totalSess = sessions.length; const stats = { percentage: totalSess > 0 ? Math.round((uRecs.length / totalSess) * 100) : 0 }; return <tr key={u.id} className="border-b border-slate-200"><td className="p-3 border border-slate-200 font-mono">{u.rollNo}</td><td className="p-3 border border-slate-200 font-bold">{u.name}</td><td className="p-3 border border-slate-200">{u.department}</td><td className="p-3 border border-slate-200 font-bold">{stats.percentage}%</td></tr> })}</tbody></table></div></div>; }
        if (printMode === 'ATT_SESSION' && printData) { const s = printData as AttendanceSession; const attendees = attendanceRecords.filter(r => r.sessionId === s.id); return <div className="min-h-screen bg-slate-100 flex flex-col"><PreviewHeader title="Session Report" filename="SessionReport" /><div id="report-printable" className="p-12 mx-auto max-w-[800px] bg-white my-8 shadow-xl print:shadow-none"><ReportHeader /><div className="text-center mb-8"><h1 className="text-2xl font-bold uppercase tracking-wide text-slate-800">{s.name}</h1><p className="text-slate-500 font-medium mt-1">{new Date(s.date).toLocaleDateString()}</p><p className="text-xs text-slate-400 mt-2">Session Attendance Sheet</p></div><table className="w-full text-sm border-collapse border border-slate-300"><thead><tr className="bg-slate-800 text-white"><th className="p-3 border border-slate-700">Roll No</th><th className="p-3 border border-slate-700">Name</th><th className="p-3 border border-slate-700">Time</th></tr></thead><tbody>{attendees.map(r => { const u = users.find(x => x.id === r.userId); return <tr key={r.id} className="border-b border-slate-200"><td className="p-3 border border-slate-200 font-mono">{u?.rollNo}</td><td className="p-3 border border-slate-200 font-bold">{u?.name}</td><td className="p-3 border border-slate-200">{new Date(r.timestamp).toLocaleTimeString()}</td></tr> })}</tbody></table></div></div>; }
    }

    // --- DETAILED STUDENT MODAL (Preserved with Update) ---
    if (viewStudent) {
        const sAttempts = attempts.filter(a => a.userId === viewStudent.id);
        const notes = viewStudent.adminNotes || [];
        return (
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex justify-end animate-fade-in">
                <div className="w-full max-w-2xl bg-white h-full shadow-2xl overflow-y-auto">
                    <div className="sticky top-0 bg-white border-b border-slate-200 z-10 flex justify-between items-center p-6">
                        <div><h2 className="text-xl font-bold text-slate-800">Student Profile</h2><p className="text-sm text-slate-500">Detailed analysis & notes</p></div>
                        <button onClick={() => setViewStudent(null)} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={24} /></button>
                    </div>
                    <div className="p-8 space-y-8">
                        {/* Basic Info */}
                        <div className="flex items-start gap-6">
                            <div className="w-24 h-24 rounded-full bg-violet-100 flex items-center justify-center text-3xl font-bold text-violet-600 border-4 border-white shadow-lg overflow-hidden">
                                {viewStudent.profileImage ? <img src={viewStudent.profileImage} className="w-full h-full object-cover" /> : viewStudent.name.charAt(0)}
                            </div>
                            <div className="flex-1">
                                <h3 className="text-2xl font-bold text-slate-900">{viewStudent.name}</h3>
                                <div className="flex flex-wrap gap-4 mt-2 text-sm text-slate-600">
                                    <span className="flex items-center gap-1"><GraduationCap size={16} /> {viewStudent.department} - Year {viewStudent.year}</span>
                                    <span className="flex items-center gap-1 font-mono"><Users size={16} /> {viewStudent.rollNo}</span>
                                </div>

                                {/* BUTTON FOR FULL REPORT */}
                                <button
                                    onClick={() => { setPrintData(viewStudent); setPrintMode('STUDENT_FULL'); }}
                                    className="mt-4 w-full bg-slate-800 text-white py-2 rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-slate-900 transition-colors shadow-lg"
                                >
                                    <FileText size={18} /> Download Full History & Answer Sheets
                                </button>
                            </div>
                        </div>
                        {/* Admin Notes */}
                        <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200">
                            <h4 className="font-bold text-yellow-800 mb-2 flex items-center gap-2"><StickyNote size={18} /> Admin Notes (Private)</h4>
                            <div className="max-h-32 overflow-y-auto space-y-2 mb-3">{notes.map(n => (<div key={n.id} className="text-sm bg-white p-2 rounded border border-yellow-100"><p className="text-slate-700">{n.note}</p><p className="text-[10px] text-slate-400 text-right">- {n.adminName} on {new Date(n.date).toLocaleDateString()}</p></div>))}{notes.length === 0 && <p className="text-sm italic text-slate-400">No notes yet.</p>}</div>
                            <div className="flex gap-2"><input className="w-full text-sm p-2 border rounded" placeholder="Add a note..." value={newAdminNote} onChange={e => setNewAdminNote(e.target.value)} /><button onClick={handleSaveNote} className="bg-yellow-600 text-white px-3 rounded font-bold text-xs">Add</button></div>
                        </div>
                        {/* History */}
                        <div><h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2 border-b pb-2"><Activity size={18} /> History</h4>{sAttempts.map(att => (<div key={att.id} className="bg-white border border-slate-200 rounded-lg p-4 mb-2"><div className="flex justify-between items-start"><div><span className="font-bold text-slate-700 block">Level {att.levelId}</span><span className="text-xs text-slate-400">{new Date(att.timestamp).toLocaleString()}</span></div><div className={`px-3 py-1 rounded text-sm font-bold ${att.passed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{att.score}% {att.passed ? 'Pass' : 'Fail'}</div></div><button onClick={() => handleViewAnswerSheet(att.id)} className="text-xs text-violet-600 font-bold mt-2 hover:underline flex items-center gap-1"><FileText size={12} /> View & Print Answer Sheet</button></div>))}</div>
                    </div>
                </div>
            </div>
        );
    }

    // --- ATTENDANCE TAB RENDER ---
    if (activeTab === 'attendance') {
        const chartData = sessions.slice(0, 10).reverse().map(s => ({
            name: s.name.substring(0, 10),
            count: attendanceRecords.filter(r => r.sessionId === s.id).length
        }));

        const filteredSessions = sessions
            .filter(s => s.name.toLowerCase().includes(sessionSearch.toLowerCase()))
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        return (
            <div className="space-y-8 animate-fade-in pb-20">

                {/* TOP HEADER: CREATE & TRENDS */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left: Create Session */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
                        <div>
                            <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2 mb-4"><CalendarCheck size={20} className="text-violet-600" /> Attendance Manager</h3>
                            <div className="space-y-3">
                                <label className="text-xs font-bold text-slate-500 uppercase">Create New Session</label>
                                <div className="flex gap-2">
                                    <input type="text" className={inputClass} placeholder="Event Name (e.g. Workshop 1)" value={newEventName} onChange={e => setNewEventName(e.target.value)} />
                                    <button onClick={handleCreateSession} className="bg-violet-600 text-white p-3 rounded-lg hover:bg-violet-700 transition-colors shadow-lg shadow-violet-200"><Plus size={20} /></button>
                                </div>
                            </div>
                        </div>
                        <div className="mt-6 pt-6 border-t flex justify-between items-center">
                            <span className="text-xs text-slate-400 font-bold uppercase">{sessions.length} Sessions Total</span>
                            <button onClick={handlePrintAttendanceBulk} className="text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1 bg-slate-100 px-3 py-1.5 rounded-lg"><Printer size={14} /> Bulk Report</button>
                        </div>
                    </div>

                    {/* Middle: Manual Entry */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                        <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2 mb-4"><UserPlus size={20} className="text-blue-600" /> Manual Entry</h3>
                        <div className="space-y-3">
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Select Active Session</label>
                                <select className="w-full p-2 border rounded text-sm bg-white" value={manualSessionId || ''} onChange={e => setManualSessionId(e.target.value)}>
                                    <option value="">-- Choose Session --</option>
                                    {sessions.filter(s => s.isActive).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Student Roll No</label>
                                <div className="flex gap-2">
                                    <input type="text" className="w-full p-2 border rounded text-sm" placeholder="7376..." value={manualRollNo} onChange={e => setManualRollNo(e.target.value)} />
                                    <button onClick={handleManualMarkAttendance} disabled={!manualSessionId || !manualRollNo} className="bg-blue-600 text-white px-4 py-2 rounded font-bold text-sm disabled:opacity-50">Add</button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Trends Chart */}
                    <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 lg:row-span-2">
                        <h4 className="font-bold text-sm text-slate-500 uppercase mb-4 text-center">Attendance Trends (Last 10)</h4>
                        <div className="h-40">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={chartData}>
                                    <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '12px' }} />
                                    <Line type="monotone" dataKey="count" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 3 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* SEARCH & FILTERS */}
                <div className="flex items-center gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <Search size={20} className="text-slate-400" />
                    <input type="text" placeholder="Search sessions by name..." className="flex-1 outline-none bg-transparent" value={sessionSearch} onChange={e => setSessionSearch(e.target.value)} />
                    <div className="h-6 w-px bg-slate-200"></div>
                    <span className="text-xs font-bold text-slate-400 uppercase">{filteredSessions.length} Results</span>
                </div>

                {/* SESSION LIST */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filteredSessions.map(s => {
                        const presentCount = attendanceRecords.filter(r => r.sessionId === s.id).length;
                        return (
                            <div key={s.id} className={`bg-white p-6 rounded-2xl border transition-all hover:shadow-md relative group overflow-hidden ${s.isActive ? 'border-green-200 shadow-green-100' : 'border-slate-200'}`}>
                                {/* Status Badge */}
                                <div className={`absolute top-0 right-0 px-3 py-1 rounded-bl-xl text-[10px] font-bold uppercase tracking-wider ${s.isActive ? 'bg-green-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
                                    {s.isActive ? 'Live' : 'Closed'}
                                </div>

                                {/* Header & Edit */}
                                <div className="mb-4 pr-12">
                                    {editingSessionId === s.id ? (
                                        <div className="flex gap-2">
                                            <input autoFocus className="w-full text-sm border rounded p-1" value={editedSessionName} onChange={e => setEditedSessionName(e.target.value)} />
                                            <button onClick={() => updateSessionName(s.id)} className="text-green-600"><CheckCircle size={18} /></button>
                                            <button onClick={() => setEditingSessionId(null)} className="text-red-500"><XCircle size={18} /></button>
                                        </div>
                                    ) : (
                                        <div>
                                            <h4 className="font-bold text-lg text-slate-800 truncate" title={s.name}>{s.name}</h4>
                                            <p className="text-xs text-slate-400 font-medium">{new Date(s.date).toLocaleDateString()} • {new Date(s.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                        </div>
                                    )}
                                </div>

                                {/* OTP Display */}
                                <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-center mb-4 group-hover:border-violet-100 transition-colors">
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Session OTP</p>
                                    <p className="text-3xl font-mono font-black text-violet-600 tracking-[0.2em]">{s.otp}</p>
                                </div>

                                {/* Stats */}
                                <div className="flex justify-between items-center mb-4 text-sm px-2">
                                    <span className="text-slate-500 font-medium">Students Present</span>
                                    <span className="font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">{presentCount}</span>
                                </div>

                                {/* Actions Grid */}
                                <div className="grid grid-cols-4 gap-2">
                                    <button onClick={() => toggleSession(s.id, s.isActive)} className={`col-span-2 py-2 rounded-lg font-bold text-xs transition-colors ${s.isActive ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}>
                                        {s.isActive ? 'Stop Session' : 'Start Session'}
                                    </button>
                                    <button onClick={() => { setEditingSessionId(s.id); setEditedSessionName(s.name); }} className="bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 flex items-center justify-center" title="Edit Name"><Edit size={16} /></button>
                                    <button onClick={() => deleteSession(s.id)} className="bg-slate-100 text-red-500 rounded-lg hover:bg-red-50 flex items-center justify-center" title="Delete Session"><Trash2 size={16} /></button>

                                    <button onClick={() => downloadSessionCSV(s.id, s.name)} className="col-span-2 bg-slate-800 text-white py-2 rounded-lg font-bold text-xs hover:bg-slate-900 flex items-center justify-center gap-1"><FileSpreadsheet size={14} /> CSV</button>
                                    <button onClick={() => handlePrintSession(s.id)} className="col-span-2 bg-violet-50 text-violet-700 py-2 rounded-lg font-bold text-xs hover:bg-violet-100 flex items-center justify-center gap-1"><Printer size={14} /> Report</button>
                                </div>
                            </div>
                        )
                    })}
                </div>

                {filteredSessions.length === 0 && (
                    <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
                        <CalendarCheck className="mx-auto h-12 w-12 text-slate-300 mb-3" />
                        <h3 className="text-lg font-medium text-slate-900">No Sessions Found</h3>
                        <p className="text-slate-500 text-sm">Create a new session to get started.</p>
                    </div>
                )}
            </div>
        );
    }

    // --- MAIN DASHBOARD LAYOUT (Preserved) ---
    return (
        <div className="space-y-6 animate-fade-in pb-12 relative font-sans">
            {/* Hidden Certificate Generator */}
            <div className="fixed -top-[9999px] left-0">
                {certData && (
                    <div ref={certRef} className="w-[800px] h-[600px] bg-white border-[20px] border-violet-900 p-10 relative text-center flex flex-col items-center justify-between" style={{ fontFamily: 'serif' }}>
                        <div className="absolute top-0 left-0 w-full h-full opacity-5 bg-slate-100 z-0" />
                        <div className="z-10 w-full"><h1 className="text-3xl font-bold uppercase tracking-wider text-slate-800">BANNARI AMMAN INSTITUTE OF TECHNOLOGY</h1><h2 className="text-2xl font-bold text-violet-800 mt-2">CODE CIRCLE CLUB</h2><div className="h-1 w-32 bg-yellow-500 mx-auto mt-4 mb-8" /><h3 className="text-5xl font-bold text-slate-900 mb-6 italic" style={{ fontFamily: 'cursive' }}>Certificate of Completion</h3><p className="text-xl text-slate-600">This is to certify that</p><h2 className="text-4xl font-bold text-violet-900 my-4 border-b-2 border-slate-300 inline-block px-8 pb-2">{certData.user.name}</h2><p className="text-lg text-slate-600">has successfully cleared the assessment for</p><h3 className="text-2xl font-bold text-slate-800 mt-2">{certData.levelName}</h3><p className="text-md text-slate-500 mt-4">Date: {new Date().toLocaleDateString()}</p></div><div className="z-10 w-full grid grid-cols-3 gap-4 mt-12 pt-8 border-t border-slate-200"><div><p className="font-bold text-slate-800 italic">Dr. Nandhini K M</p><p className="text-xs text-slate-500 uppercase">Coordinator</p></div><div><p className="font-bold text-slate-800 italic">Dr. Dhanasekar R</p><p className="text-xs text-slate-500 uppercase">Faculty Head</p></div><div><p className="font-bold text-slate-800 italic">Dr. Palanisamy C</p><p className="text-xs text-slate-500 uppercase">Principal</p></div></div>
                    </div>
                )}
            </div>

            {/* TABS */}

            {activeTab === 'analytics' && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                            <div className="absolute -right-6 -top-6 w-24 h-24 bg-violet-50 rounded-full group-hover:scale-110 transition-transform"></div>
                            <div className="relative z-10"><div className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Total Students</div><div className="text-4xl font-black text-slate-800">{totalUsers}</div></div>
                        </div>
                        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                            <div className="absolute -right-6 -top-6 w-24 h-24 bg-blue-50 rounded-full group-hover:scale-110 transition-transform"></div>
                            <div className="relative z-10"><div className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Total Attempts</div><div className="text-4xl font-black text-slate-800">{totalAttempts}</div></div>
                        </div>
                        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                            <div className="absolute -right-6 -top-6 w-24 h-24 bg-yellow-50 rounded-full group-hover:scale-110 transition-transform"></div>
                            <div className="relative z-10"><div className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Average Score</div><div className="text-4xl font-black text-slate-800">{avgScore}%</div></div>
                        </div>
                        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                            <div className="absolute -right-6 -top-6 w-24 h-24 bg-green-50 rounded-full group-hover:scale-110 transition-transform"></div>
                            <div className="relative z-10"><div className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Pass Rate</div><div className="text-4xl font-black text-green-600">{totalAttempts > 0 ? Math.round((passCount / totalAttempts) * 100) : 0}%</div></div>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm"><h4 className="font-bold mb-6 text-slate-800">Level Performance</h4><div className="h-72"><ResponsiveContainer width="100%" height="100%"><BarChart data={levelStats}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 12 }} /><YAxis tick={{ fontSize: 12 }} /><Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} /><Bar dataKey="avg" fill="#8b5cf6" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div></div>
                        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm"><h4 className="font-bold mb-6 text-slate-800">Department Comparison</h4><div className="h-72"><ResponsiveContainer width="100%" height="100%"><BarChart data={getDeptStats()}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 12 }} /><YAxis tick={{ fontSize: 12 }} /><Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} /><Bar dataKey="avgScore" fill="#f59e0b" name="Avg Score" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div></div>
                    </div>
                </div>
            )}

            {/* LOGS TAB - Fixed & Enhanced */}
            {activeTab === 'logs' && (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-lg flex items-center gap-2 text-slate-800"><Activity size={20} className="text-violet-600" /> System Activity Logs</h3>
                        <button onClick={refreshLogs} className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-sm font-bold transition-colors">
                            <RefreshCw size={14} /> Refresh Logs
                        </button>
                    </div>
                    <div className="overflow-hidden rounded-xl border border-slate-100">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider text-xs">
                                <tr>
                                    <th className="p-4">Time</th>
                                    <th className="p-4">Admin</th>
                                    <th className="p-4">Action</th>
                                    <th className="p-4">Details</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {logs.map((log) => (
                                    <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="p-4 text-slate-500 whitespace-nowrap font-mono text-xs">{new Date(log.timestamp).toLocaleString()}</td>
                                        <td className="p-4 font-bold text-slate-800">{log.adminName}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider
                                          ${log.action.toLowerCase().includes('delete') || log.action.toLowerCase().includes('block') ? 'bg-red-100 text-red-600' :
                                                    log.action.toLowerCase().includes('create') || log.action.toLowerCase().includes('add') ? 'bg-green-100 text-green-600' :
                                                        'bg-blue-100 text-blue-600'}`}>
                                                {log.action}
                                            </span>
                                        </td>
                                        <td className="p-4 text-slate-600 truncate max-w-md" title={log.details}>{log.details}</td>
                                    </tr>
                                ))}
                                {logs.length === 0 && (
                                    <tr><td colSpan={4} className="p-8 text-center text-slate-400 italic">No activity logs recorded yet.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* SETTINGS TAB - Enhanced UI */}
            {activeTab === 'settings' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                        <h3 className="font-bold text-lg mb-6 flex items-center gap-2 text-slate-800"><Sliders size={20} className="text-violet-600" /> Portal Configuration</h3>
                        <div className="space-y-6">
                            {/* Maintenance Mode Toggle */}
                            <div className={`flex items-center justify-between p-5 border rounded-xl transition-all ${settings.maintenanceMode ? 'bg-red-50 border-red-200' : 'bg-white border-slate-200'}`}>
                                <div>
                                    <h4 className={`font-bold ${settings.maintenanceMode ? 'text-red-700' : 'text-slate-800'}`}>Maintenance Mode</h4>
                                    <p className={`text-xs mt-1 ${settings.maintenanceMode ? 'text-red-500' : 'text-slate-500'}`}>
                                        {settings.maintenanceMode ? 'System is locked for students.' : 'System is active.'}
                                    </p>
                                </div>
                                <button onClick={() => toggleSetting('maintenanceMode')} className={`w-14 h-8 rounded-full transition-colors relative focus:outline-none ${settings.maintenanceMode ? 'bg-red-500' : 'bg-slate-300'}`}>
                                    <div className={`w-6 h-6 bg-white rounded-full shadow-md absolute top-1 transition-all ${settings.maintenanceMode ? 'left-7' : 'left-1'}`} />
                                </button>
                            </div>

                            {/* Strict Mode Toggle */}
                            <div className="flex items-center justify-between p-5 border border-slate-200 rounded-xl bg-white">
                                <div>
                                    <h4 className="font-bold text-slate-800">Anti-Cheat Strict Mode</h4>
                                    <p className="text-xs text-slate-500 mt-1">Enforce tab switching limits & shortcuts.</p>
                                </div>
                                <button onClick={() => toggleSetting('strictMode')} className={`w-14 h-8 rounded-full transition-colors relative focus:outline-none ${settings.strictMode ? 'bg-violet-600' : 'bg-slate-300'}`}>
                                    <div className={`w-6 h-6 bg-white rounded-full shadow-md absolute top-1 transition-all ${settings.strictMode ? 'left-7' : 'left-1'}`} />
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                        <h3 className="font-bold text-lg mb-6 flex items-center gap-2 text-slate-800"><Database size={20} className="text-violet-600" /> Database Management</h3>
                        <div className="space-y-4">
                            <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl text-sm text-blue-800">
                                <p className="font-bold mb-1">Backup & Restore</p>
                                <p className="opacity-80">Download a full JSON backup of the system to prevent data loss.</p>
                            </div>
                            <button onClick={() => alert('Database export feature coming soon!')} className="w-full flex items-center justify-center gap-2 bg-slate-800 text-white py-3.5 rounded-xl font-bold hover:bg-slate-900 transition-colors shadow-lg shadow-slate-200">
                                <Download size={18} /> Download Database Backup
                            </button>
                            <div className="relative">
                                <input type="file" ref={dbInputRef} accept=".json" onChange={handleDBImport} className="hidden" />
                                <button onClick={() => dbInputRef.current?.click()} className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-slate-300 text-slate-600 py-3.5 rounded-xl font-bold hover:bg-slate-50 hover:border-slate-400 transition-all">
                                    <Upload size={18} /> Restore Database from Backup
                                </button>
                            </div>
                            <div className="pt-6 mt-6 border-t border-slate-100 text-center">
                                <button onClick={() => { if (confirm("WARNING: This will wipe all data permanently. Are you sure?")) alert('Hard reset feature coming soon!') }} className="text-red-500 text-xs font-bold hover:text-red-600 transition-colors">
                                    Factory Reset System (Clear LocalStorage)
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ... (Preserving other tabs: Users, Assessments, Announcements, Materials, Reports, Attendance, Leaderboard) ... */}
            {/* Due to character limits, I'm ensuring the key tabs requested (Logs, Settings, and overall UI style) are fully replaced above.
          The logic below is standard rendering for other tabs, ensuring they use the new styles. */}

            {activeTab === 'users' && (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between gap-4"><h3 className="text-lg font-bold text-slate-800">Student Directory</h3><div className="flex items-center gap-3"><div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} /><input type="text" placeholder="Search..." className="w-full pl-10 pr-4 py-2 border rounded-lg" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} /></div><button onClick={() => setShowPasswords(!showPasswords)} className="p-2 border rounded">{showPasswords ? <Eye size={20} /> : <Lock size={20} />}</button></div></div>
                    <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between"><div><h4 className="font-bold text-sm text-slate-700">Bulk User Registration</h4><p className="text-xs text-slate-500">Upload CSV with: Name, RollNo, Dept, Email, Phone, Year, Password</p></div><div><input type="file" ref={fileInputRef} accept=".csv" className="hidden" onChange={handleBulkUserUpload} /><button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 bg-violet-600 text-white px-4 py-2 rounded-lg font-bold text-xs hover:bg-violet-700"><Upload size={16} /> Upload CSV</button></div></div>
                    <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-slate-500 font-medium"><tr><th className="p-4">Student</th><th className="p-4">Department</th><th className="p-4">Level</th><th className="p-4">Status</th><th className="p-4 text-right">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{users.filter(u => u.role !== 'ADMIN' && u.name.toLowerCase().includes(searchTerm.toLowerCase())).map(u => (<tr key={u.id} className="hover:bg-slate-50"><td className="p-4"><div className="font-bold">{u.name}</div><div className="text-xs text-slate-500">{u.rollNo}</div>{showPasswords && <div className="text-xs text-red-400">{u.password}</div>}</td><td className="p-4">{u.department}</td><td className="p-4">Lvl {u.currentLevel}</td><td className="p-4">{u.isBlocked ? <span className="text-red-600 font-bold">Blocked</span> : <span className="text-green-600 font-bold">Active</span>}</td><td className="p-4 flex justify-end gap-2"><button onClick={() => setViewStudent(u)} className="p-2 hover:bg-slate-100 text-slate-600 rounded" title="View Details"><Eye size={16} /></button><button onClick={() => handleDownloadCert(u, `Level ${Math.max(1, u.currentLevel - 1)}`)} className="p-2 hover:bg-violet-100 text-violet-600 rounded" title="Download Cert"><Medal size={16} /></button><button onClick={() => toggleBlockUser(u.id, u.isBlocked)} className={`p-2 rounded ${u.isBlocked ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>{u.isBlocked ? <Unlock size={16} /> : <Lock size={16} />}</button><button onClick={async () => { if (confirm('Reset?')) { await apiService.resetUserProgress(u.id); setUsers(await apiService.getUsers()); } }} className="p-2 rounded bg-orange-100 text-orange-600"><RotateCcw size={16} /></button></td></tr>))}</tbody></table></div>
                </div>
            )}

            {activeTab === 'assessments' && (
                <div>
                    {!editingLevel ? (
                        <div className="space-y-6">
                            <div className="flex justify-between items-center"><h3 className="text-xl font-bold text-slate-800">Manage Assessments</h3><button onClick={() => { setEditingLevel({ id: levels.length + 1, title: '', description: '', durationMinutes: 10, passingScore: 60, category: 'General', questions: [], enableNegativeMarking: false, shuffleQuestions: true, showAnswersAfter: false }); setIsNewLevel(true); }} className="bg-violet-600 text-white px-4 py-2 rounded-lg font-bold flex gap-2"><Plus size={18} /> Create Level</button></div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">{levels.map(l => (<div key={l.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6"><div className="flex justify-between mb-4"><span className="bg-violet-100 text-violet-700 text-xs font-bold px-2 py-1 rounded">{l.category}</span><div className="flex gap-2"><button onClick={() => { setEditingLevel(JSON.parse(JSON.stringify(l))); setIsNewLevel(false); }} className="text-slate-400 hover:text-violet-600"><Edit size={18} /></button><button onClick={async () => { if (confirm('Delete?')) { await apiService.deleteLevel(l.id); setLevels(await apiService.getLevels()); } }} className="text-slate-400 hover:text-red-600"><Trash2 size={18} /></button></div></div><h4 className="font-bold text-lg text-slate-800">{l.title}</h4><p className="text-sm text-slate-500 mb-4">{l.questions.length} Questions • {l.durationMinutes} mins</p></div>))}</div>
                        </div>
                    ) : (
                        <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
                            <div className="bg-slate-50 p-6 border-b flex justify-between items-center"><h3 className="text-xl font-bold">{isNewLevel ? 'Create' : 'Edit'} Level</h3><div className="flex gap-3"><button onClick={() => setEditingLevel(null)} className="px-4 py-2 rounded border">Cancel</button><button onClick={async () => { if (editingLevel.title) { if (isNewLevel) { await apiService.createLevel(editingLevel); } else { await apiService.updateLevel(editingLevel); } setLevels(await apiService.getLevels()); setEditingLevel(null); } }} className="px-6 py-2 bg-green-600 text-white rounded font-bold">Save</button></div></div>
                            <div className="p-8 space-y-6">
                                <input type="text" className={inputClass} value={editingLevel.title} onChange={e => setEditingLevel({ ...editingLevel, title: e.target.value })} placeholder="Level Title" />
                                <textarea className={inputClass} value={editingLevel.description} onChange={e => setEditingLevel({ ...editingLevel, description: e.target.value })} placeholder="Description" />
                                <div className="grid grid-cols-3 gap-4">
                                    <input type="number" className={inputClass} value={editingLevel.durationMinutes} onChange={e => setEditingLevel({ ...editingLevel, durationMinutes: +e.target.value })} placeholder="Mins" />
                                    <input type="number" className={inputClass} value={editingLevel.passingScore} onChange={e => setEditingLevel({ ...editingLevel, passingScore: +e.target.value })} placeholder="Pass %" />
                                    <input type="text" className={inputClass} value={editingLevel.category} onChange={e => setEditingLevel({ ...editingLevel, category: e.target.value })} placeholder="Category" />
                                </div>

                                {/* New Configs */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-slate-50 rounded border">
                                    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={editingLevel.shuffleQuestions} onChange={e => setEditingLevel({ ...editingLevel, shuffleQuestions: e.target.checked })} /> Shuffle Questions</label>
                                    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={editingLevel.enableNegativeMarking} onChange={e => setEditingLevel({ ...editingLevel, enableNegativeMarking: e.target.checked })} /> Negative Marking</label>
                                    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={editingLevel.showAnswersAfter} onChange={e => setEditingLevel({ ...editingLevel, showAnswersAfter: e.target.checked })} /> Review Mode</label>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div><label className="text-xs font-bold">Start Date</label><input type="datetime-local" className={inputClass} value={editingLevel.startDate || ''} onChange={e => setEditingLevel({ ...editingLevel, startDate: e.target.value })} /></div>
                                    <div><label className="text-xs font-bold">End Date</label><input type="datetime-local" className={inputClass} value={editingLevel.endDate || ''} onChange={e => setEditingLevel({ ...editingLevel, endDate: e.target.value })} /></div>
                                </div>

                                <hr />
                                <div className="bg-blue-50 p-4 rounded border">
                                    <h5 className="font-bold text-xs uppercase mb-2 text-blue-800">Bulk Question Import (CSV)</h5>
                                    <p className="text-xs text-blue-600 mb-2">Format: Question Text, Option1, Option2, Option3, Option4, CorrectIndex(0-3)</p>
                                    <input type="file" accept=".csv" onChange={handleCSVQuestionImport} className="text-sm" />
                                </div>

                                <h5 className="font-bold text-sm mt-4">Manual Question Editor ({editingLevel.questions.length})</h5>
                                {editingLevel.questions.map((q, idx) => (
                                    <div key={q.id || idx} className="border p-4 rounded bg-slate-50"><div className="flex justify-between mb-2"><span className="font-bold text-sm">Q{idx + 1}</span><button onClick={() => { const qs = [...editingLevel.questions]; qs.splice(idx, 1); setEditingLevel({ ...editingLevel, questions: qs }); }} className="text-red-500"><Trash2 size={16} /></button></div><input className="w-full mb-2 p-2 border rounded" value={q.text} onChange={e => { const qs = [...editingLevel.questions]; qs[idx].text = e.target.value; setEditingLevel({ ...editingLevel, questions: qs }); }} /><div className="grid grid-cols-2 gap-2">{q.options.map((opt, oIdx) => (<div key={oIdx} className="flex gap-2"><input type="radio" checked={q.correctAnswer === oIdx} onChange={() => { const qs = [...editingLevel.questions]; qs[idx].correctAnswer = oIdx; setEditingLevel({ ...editingLevel, questions: qs }); }} /><input className="w-full p-1 border rounded text-sm" value={opt} onChange={e => { const qs = [...editingLevel.questions]; qs[idx].options[oIdx] = e.target.value; setEditingLevel({ ...editingLevel, questions: qs }); }} /></div>))}</div></div>
                                ))}
                                <button onClick={() => setEditingLevel({ ...editingLevel, questions: [...editingLevel.questions, { id: Date.now().toString(), text: '', options: ['', '', '', ''], correctAnswer: 0 }] })} className="w-full border-dashed border-2 border-violet-300 p-2 rounded text-violet-600 font-bold">+ Add Question</button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* NEW: ANNOUNCEMENTS & NOTIFICATIONS TAB */}
            {activeTab === 'announcements' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-fit">
                        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><Bell size={20} /> Global Announcement</h3>
                        <div className="space-y-4">
                            <input type="text" className={inputClass} placeholder="Title" value={newAnnounce.title} onChange={e => setNewAnnounce({ ...newAnnounce, title: e.target.value })} />
                            <textarea className={inputClass} rows={3} placeholder="Public message..." value={newAnnounce.message} onChange={e => setNewAnnounce({ ...newAnnounce, message: e.target.value })} />
                            <button onClick={handlePostAnnouncement} className="w-full bg-violet-600 text-white py-2 rounded-lg font-bold">Post Publicly</button>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-fit">
                        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><Send size={20} /> Send Direct Notification</h3>
                        <div className="space-y-4">
                            <select className={inputClass} value={notifData.userId} onChange={e => setNotifData({ ...notifData, userId: e.target.value })}>
                                <option value="">Select User or Broadcast</option>
                                <option value="ALL">ALL USERS (Broadcast)</option>
                                {users.filter(u => u.role !== 'ADMIN').map(u => <option key={u.id} value={u.id}>{u.name} ({u.rollNo})</option>)}
                            </select>
                            <textarea className={inputClass} rows={3} placeholder="Private alert message..." value={notifData.message} onChange={e => setNotifData({ ...notifData, message: e.target.value })} />
                            <button onClick={handleSendNotification} className="w-full bg-slate-800 text-white py-2 rounded-lg font-bold">Send Alert</button>
                        </div>
                    </div>

                    <div className="md:col-span-2 space-y-4">
                        <h3 className="font-bold text-slate-800">Active Announcements</h3>
                        {announcements.map(ann => (
                            <div key={ann.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex justify-between items-start group">
                                <div><h4 className="font-bold text-slate-800 text-lg">{ann.title}</h4><p className="text-slate-600 mt-2">{ann.message}</p></div>
                                <button onClick={() => deleteAnnouncement(ann.id)} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={18} /></button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* NEW: MATERIALS TAB */}
            {activeTab === 'materials' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-fit">
                        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><Upload size={20} /> {editingMaterial ? 'Edit Material' : 'Upload Material'}</h3>
                        <div className="space-y-4">
                            {editingMaterial && <div className="p-3 bg-yellow-50 rounded border border-yellow-200 text-xs mb-2">Editing: <strong>{editingMaterial.title}</strong></div>}
                            <input type="text" className={inputClass} placeholder="Title" value={editingMaterial ? editingMaterial.title : newMaterial.title} onChange={e => editingMaterial ? setEditingMaterial({ ...editingMaterial, title: e.target.value }) : setNewMaterial({ ...newMaterial, title: e.target.value })} />
                            <select className={inputClass} value={editingMaterial ? editingMaterial.type : newMaterial.type} onChange={e => editingMaterial ? setEditingMaterial({ ...editingMaterial, type: e.target.value as any }) : setNewMaterial({ ...newMaterial, type: e.target.value })}><option value="LINK">External Link</option><option value="PDF">PDF Document</option><option value="VIDEO">Video URL</option></select>
                            <select className={inputClass} value={editingMaterial ? editingMaterial.levelId : newMaterial.levelId} onChange={e => editingMaterial ? setEditingMaterial({ ...editingMaterial, levelId: Number(e.target.value) }) : setNewMaterial({ ...newMaterial, levelId: Number(e.target.value) })}>{levels.map(l => <option key={l.id} value={l.id}>Level {l.id}</option>)}</select>
                            <input type="text" className={inputClass} placeholder="URL" value={editingMaterial ? editingMaterial.url : newMaterial.url} onChange={e => editingMaterial ? setEditingMaterial({ ...editingMaterial, url: e.target.value }) : setNewMaterial({ ...newMaterial, url: e.target.value })} />
                            {editingMaterial ? <div className="flex gap-2"><button onClick={() => setEditingMaterial(null)} className="flex-1 py-2 bg-slate-100 rounded">Cancel</button><button onClick={handleUpdateMaterial} className="flex-1 py-2 bg-green-600 text-white rounded">Save</button></div> : <button onClick={handleAddMaterial} className="w-full bg-violet-600 text-white py-2 rounded">Add</button>}
                        </div>
                    </div>
                    <div className="md:col-span-2 space-y-4">
                        <h3 className="font-bold text-slate-800 mb-4">Existing Materials</h3>
                        {materials.map(mat => (
                            <div key={mat.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex justify-between items-center group">
                                <div className="flex items-center gap-4"><div className={`p-3 rounded-lg ${mat.type === 'PDF' ? 'bg-red-100 text-red-600' : mat.type === 'VIDEO' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}`}>{mat.type === 'PDF' ? <FileText size={20} /> : mat.type === 'VIDEO' ? <Video size={20} /> : <LinkIcon size={20} />}</div><div><h4 className="font-bold text-slate-800">{mat.title}</h4><div className="flex items-center gap-2 text-xs text-slate-500 mt-1"><span className="bg-slate-100 px-2 py-0.5 rounded font-bold">Level {mat.levelId}</span><a href={mat.url} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline truncate max-w-[200px]">{mat.url}</a></div></div></div>
                                <div className="flex items-center gap-2"><button onClick={() => setEditingMaterial(mat)} className="text-slate-300 hover:text-violet-600 opacity-0 group-hover:opacity-100 transition-opacity p-2"><Edit size={18} /></button><button onClick={() => handleDeleteMaterial(mat.id)} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-2"><Trash2 size={18} /></button></div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* --- REPORTS TAB --- */}
            {activeTab === 'reports' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
                    {/* Quick Exports */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between hover:shadow-md transition-shadow">
                        <div><div className="flex items-center gap-3 mb-4"><div className="bg-blue-100 p-3 rounded-lg text-blue-600"><FileSpreadsheet size={24} /></div><div><h4 className="font-bold text-slate-800">Question Bank</h4><p className="text-xs text-slate-500">Export all questions.</p></div></div></div>
                        <button onClick={exportQuestions} className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg flex items-center justify-center gap-2 transition-colors"><Download size={18} /> Download CSV</button>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between hover:shadow-md transition-shadow">
                        <div><div className="flex items-center gap-3 mb-4"><div className="bg-violet-100 p-3 rounded-lg text-violet-600"><Users size={24} /></div><div><h4 className="font-bold text-slate-800">Student Directory</h4><p className="text-xs text-slate-500">Export student list.</p></div></div>
                            <select className="w-full text-sm border rounded p-2 mb-4" value={dirFilters.dept} onChange={e => setDirFilters({ ...dirFilters, dept: e.target.value })}><option value="">All Departments</option>{["CSE", "IT", "ECE", "EEE", "MECH", "CIVIL", "AIDS", "CSBS"].map(d => <option key={d} value={d}>{d}</option>)}</select>
                        </div>
                        <button onClick={exportStudents} className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg flex items-center justify-center gap-2 transition-colors"><Download size={18} /> Download CSV</button>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between hover:shadow-md transition-shadow">
                        <div><div className="flex items-center gap-3 mb-4"><div className="bg-green-100 p-3 rounded-lg text-green-600"><FileBarChart size={24} /></div><div><h4 className="font-bold text-slate-800">Assessment Results</h4><p className="text-xs text-slate-500">Export all attempts.</p></div></div></div>
                        <button onClick={exportResults} className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg flex items-center justify-center gap-2 transition-colors"><Download size={18} /> Download CSV</button>
                    </div>

                    {/* Comprehensive Report Generation - Full Width */}
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 col-span-1 md:col-span-2 lg:col-span-3">
                        <div className="flex items-center gap-3 mb-6 border-b pb-4"><div className="bg-slate-800 text-white p-3 rounded-lg"><Printer size={24} /></div><div><h3 className="text-xl font-bold text-slate-800">Advanced Report Generation</h3><p className="text-slate-500 text-sm">Create comprehensive PDFs with headers, profiles, and detailed answer sheets.</p></div></div>

                        <div className="flex flex-col lg:flex-row gap-8 items-start">
                            {/* Bulk Summary Section */}
                            <div className="flex-1 w-full p-4 border rounded-xl bg-slate-50">
                                <h4 className="font-bold text-slate-700 mb-2">Performance Summary</h4>
                                <p className="text-xs text-slate-500 mb-4">Generates a table summary of levels, scores, and pass status.</p>
                                <label className="block text-xs font-bold text-slate-700 mb-2">Filter Department</label>
                                <select className="w-full p-3 mb-4 border rounded-lg bg-white" value={bulkFilters.dept} onChange={e => setBulkFilters({ ...bulkFilters, dept: e.target.value })}><option value="">All Departments</option>{["CSE", "IT", "ECE", "EEE", "MECH", "CIVIL", "AIDS", "CSBS"].map(d => <option key={d} value={d}>{d}</option>)}</select>
                                <div className="flex gap-2">
                                    <button onClick={handleBulkExport} className="flex-1 bg-slate-800 text-white px-4 py-3 rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-slate-900 transition-colors shadow-lg"><Printer size={18} /> Summary PDF</button>
                                    <button onClick={handleBulkExcelExport} className="flex-1 bg-green-700 text-white px-4 py-3 rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-green-800 transition-colors shadow-lg"><FileSpreadsheet size={18} /> Excel Export</button>
                                </div>
                            </div>

                            {/* Bulk Full History Section */}
                            <div className="flex-1 w-full p-4 border rounded-xl bg-violet-50 border-violet-100">
                                <h4 className="font-bold text-violet-900 mb-2">Comprehensive Batch Reports</h4>
                                <p className="text-xs text-violet-700 mb-4">Generates a single PDF containing detailed profiles, attendance, and ALL answer sheets for every selected student.</p>

                                <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg flex items-start gap-2 mb-4">
                                    <div className="text-yellow-600 mt-0.5"><AlertTriangle size={14} /></div>
                                    <p className="text-[10px] text-yellow-800 font-medium">Warning: Files can be very large. Use department filters to keep sizes manageable.</p>
                                </div>

                                <button onClick={handleBulkFullHistoryExport} className="w-full bg-violet-800 text-white px-6 py-3 rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-violet-900 transition-colors shadow-lg shadow-violet-200">
                                    <FileText size={18} /> Download Batch History (PDF)
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Student Detail Modal */}
            {viewStudent && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50" onClick={() => setViewStudent(null)}>
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                        {/* Header */}
                        <div className="bg-gradient-to-r from-violet-600 to-purple-700 p-6 text-white">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h2 className="text-2xl font-bold">{viewStudent.name}</h2>
                                    <p className="text-violet-100 text-sm mt-1">{viewStudent.rollNo} • {viewStudent.department}</p>
                                </div>
                                <button onClick={() => setViewStudent(null)} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
                                    <X size={24} />
                                </button>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="p-6 space-y-6">
                            {/* Basic Info */}
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                <div className="p-4 bg-slate-50 rounded-lg">
                                    <p className="text-xs text-slate-500 uppercase font-bold mb-1">Email</p>
                                    <p className="text-sm font-medium text-slate-900">{viewStudent.email}</p>
                                </div>
                                <div className="p-4 bg-slate-50 rounded-lg">
                                    <p className="text-xs text-slate-500 uppercase font-bold mb-1">Current Level</p>
                                    <p className="text-sm font-medium text-slate-900">Level {viewStudent.currentLevel}</p>
                                </div>
                                <div className="p-4 bg-slate-50 rounded-lg">
                                    <p className="text-xs text-slate-500 uppercase font-bold mb-1">Status</p>
                                    <p className={`text-sm font-bold ${viewStudent.isBlocked ? 'text-red-600' : 'text-green-600'}`}>
                                        {viewStudent.isBlocked ? 'Blocked' : 'Active'}
                                    </p>
                                </div>
                            </div>

                            {/* Attempts History */}
                            <div>
                                <h3 className="font-bold text-lg text-slate-800 mb-4">Assessment History</h3>
                                <div className="space-y-2">
                                    {attempts.filter(a => a.userId === viewStudent.id).length > 0 ? (
                                        attempts.filter(a => a.userId === viewStudent.id).map(attempt => {
                                            const level = levels.find(l => l.id === attempt.levelId);
                                            return (
                                                <div key={attempt.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                                                    <div className="flex items-center gap-4">
                                                        <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold ${attempt.passed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                                            }`}>
                                                            {attempt.score}%
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-slate-900">{level?.title || `Level ${attempt.levelId}`}</p>
                                                            <p className="text-xs text-slate-500">{new Date(attempt.timestamp).toLocaleString()}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${attempt.passed ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
                                                            }`}>
                                                            {attempt.passed ? 'PASS' : 'FAIL'}
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    ) : (
                                        <p className="text-center text-slate-500 py-8">No assessment attempts yet</p>
                                    )}
                                </div>
                            </div>

                            {/* Admin Notes */}
                            <div>
                                <h3 className="font-bold text-lg text-slate-800 mb-4">Admin Notes</h3>
                                <div className="space-y-3 mb-4">
                                    {viewStudent.adminNotes && viewStudent.adminNotes.length > 0 ? (
                                        viewStudent.adminNotes.map((note, idx) => (
                                            <div key={idx} className="p-3 bg-yellow-50 border-l-4 border-yellow-500 rounded">
                                                <p className="text-xs text-yellow-700 font-bold mb-1">{note.by} • {new Date(note.timestamp).toLocaleString()}</p>
                                                <p className="text-sm text-slate-700">{note.note}</p>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-slate-500 italic">No notes yet</p>
                                    )}
                                </div>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        placeholder="Add a note..."
                                        className="flex-1 px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none"
                                        value={newAdminNote}
                                        onChange={(e) => setNewAdminNote(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && handleSaveNote()}
                                    />
                                    <button
                                        onClick={handleSaveNote}
                                        className="px-6 py-2 bg-violet-600 text-white rounded-lg font-bold hover:bg-violet-700 transition-colors"
                                    >
                                        Add Note
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
