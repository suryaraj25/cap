
import React, { useState, useEffect, useRef } from 'react';
import { User, Level, StudyMaterial, Notification, Attempt, Announcement, AttendanceSession } from '../types';
import { apiService } from '../services/apiService';
import { Lock, Unlock, PlayCircle, Star, Medal, Clock, CheckCircle as CheckIcon, Hash, CalendarCheck, BookOpen, Download, User as UserIcon, AlertCircle, FileText, ExternalLink, Zap, Video, Camera, PieChart, Trophy, Bell, Github, Linkedin, Timer, Pause, Play, RotateCcw } from 'lucide-react';
import { Assessment } from './Assessment';
import html2canvas from 'html2canvas';

interface StudentDashboardProps {
    user: User;
    refreshUser: () => void;
    currentView: string;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ user, refreshUser, currentView }) => {
    const [activeAssessment, setActiveAssessment] = useState<Level | null>(null);
    const [otp, setOtp] = useState('');
    const [otpMsg, setOtpMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);
    const certRef = useRef<HTMLDivElement>(null);
    const [generatingCertFor, setGeneratingCertFor] = useState<string | null>(null);

    // Profile State
    const [passData, setPassData] = useState({ old: '', new: '', confirm: '' });
    const [passMsg, setPassMsg] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [socialLinks, setSocialLinks] = useState({ github: user.socialLinks?.github || '', linkedin: user.socialLinks?.linkedin || '' });

    // Study Timer State
    const [studyTime, setStudyTime] = useState(25 * 60);
    const [isTimerRunning, setIsTimerRunning] = useState(false);

    useEffect(() => {
        let interval: any;
        if (isTimerRunning && studyTime > 0) {
            interval = setInterval(() => setStudyTime(prev => prev - 1), 1000);
        } else if (studyTime === 0) {
            setIsTimerRunning(false);
            new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg').play().catch(() => { });
            alert("Study Session Complete!");
        }
        return () => clearInterval(interval);
    }, [isTimerRunning, studyTime]);

    const formatTimer = (s: number) => {
        const mins = Math.floor(s / 60);
        const secs = s % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    // Data State
    const [levels, setLevels] = useState<Level[]>([]);
    const [attempts, setAttempts] = useState<Attempt[]>([]);
    const [attendanceStats, setAttendanceStats] = useState<any>({ percentage: 0, attendedCount: 0, totalEvents: 0, history: [] });
    const [materials, setMaterials] = useState<StudyMaterial[]>([]);
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);

    // Fetch Data
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [l, att, attStats, mat, ann, notif] = await Promise.all([
                    apiService.getLevels(),
                    apiService.getAttempts(user.id),
                    apiService.getUserAttendanceStats(user.id),
                    apiService.getMaterials(),
                    apiService.getAnnouncements(),
                    // Mock notification fetch - in real app would be endpoint
                    new Promise<Notification[]>(r => r([]))
                ]);
                setLevels(l);
                setAttempts(att);
                setAttendanceStats(attStats);
                setMaterials(mat);
                setAnnouncements(ann);
                // setNotifications(notif); // Mock notif
            } catch (e) { console.error(e); }
            setLoading(false);
        };
        fetchData();
    }, [user.id, refreshUser]);

    // --- TOPIC ANALYSIS CALC ---
    const getTopicStats = () => {
        const stats: Record<string, { total: number, correct: number }> = {};
        attempts.forEach(att => {
            const lvl = levels.find(l => l.id === att.levelId);
            if (lvl && att.answers) {
                const cat = lvl.category;
                if (!stats[cat]) stats[cat] = { total: 0, correct: 0 };
                // Approximate based on score since we track score per attempt
                const qCount = lvl.questions.length;
                const correctCount = Math.round((att.score / 100) * qCount);
                stats[cat].total += qCount;
                stats[cat].correct += correctCount;
            }
        });
        return Object.entries(stats).map(([key, val]) => ({
            name: key, score: Math.round((val.correct / val.total) * 100)
        }));
    };

    const handleStartLevel = (level: Level) => {
        // Check Dates
        const now = new Date();
        if (level.startDate && new Date(level.startDate) > now) {
            alert(`Assessment starts on ${new Date(level.startDate).toLocaleString()}`);
            return;
        }
        if (level.endDate && new Date(level.endDate) < now) {
            alert(`Assessment ended on ${new Date(level.endDate).toLocaleString()}`);
            return;
        }
        setActiveAssessment(level);
    };
    const handleAssessmentComplete = () => { setActiveAssessment(null); refreshUser(); };

    const handleMarkAttendance = async (e: React.FormEvent) => {
        e.preventDefault();
        if (otp.length < 6) return;
        try {
            const res = await apiService.markAttendance(user.id, otp);
            setOtpMsg({ type: res.success ? 'success' : 'error', text: res.message });
            setOtp('');
            if (res.success) refreshUser();
        } catch (e) { console.error(e); }
    };

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (passData.new !== passData.confirm) { setPassMsg('Mismatch'); return; }
        const updatedUser = { ...user, password: passData.new };
        await apiService.updateUser(updatedUser);
        setPassMsg('Success');
        setTimeout(() => refreshUser(), 500);
    };

    const handleSaveSocials = async () => {
        await apiService.updateUser({ ...user, socialLinks });
        refreshUser();
        alert("Profile links updated!");
    };

    const handleProfileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = async () => {
                const base64String = reader.result as string;
                await apiService.updateUser({ ...user, profileImage: base64String });
                refreshUser();
            };
            reader.readAsDataURL(file);
        }
    };

    const downloadCertificate = (levelTitle: string) => {
        if (!certRef.current) return;
        setGeneratingCertFor(levelTitle);
        setTimeout(() => {
            html2canvas(certRef.current!, { scale: 2 }).then(canvas => {
                const link = document.createElement('a');
                link.download = `Certificate_${user.name}.png`;
                link.href = canvas.toDataURL('image/png');
                link.click();
                setGeneratingCertFor(null);
            });
        }, 500);
    };

    if (activeAssessment) {
        return (
            <Assessment
                level={activeAssessment}
                userId={user.id}
                onComplete={handleAssessmentComplete}
                onCancel={() => setActiveAssessment(null)}
            />
        );
    }

    // --- ATTENDANCE VIEW ---
    if (currentView === 'attendance') {
        return (
            <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm text-center">
                        <p className="text-slate-500 text-xs font-bold uppercase">Attendance %</p>
                        <p className={`text-4xl font-bold ${attendanceStats.percentage >= 75 ? 'text-green-600' : 'text-red-600'}`}>{attendanceStats.percentage}%</p>
                    </div>
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm text-center">
                        <p className="text-slate-500 text-xs font-bold uppercase">Sessions Attended</p>
                        <p className="text-4xl font-bold text-violet-600">{attendanceStats.attendedCount}/{attendanceStats.totalEvents}</p>
                    </div>
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-center">
                        <form onSubmit={handleMarkAttendance} className="flex flex-col gap-2">
                            <input type="text" maxLength={6} placeholder="Enter OTP" className="w-full text-center border p-2 rounded text-lg tracking-widest font-mono uppercase focus:ring-2 focus:ring-violet-500 outline-none" value={otp} onChange={e => setOtp(e.target.value)} />
                            <button type="submit" className="bg-slate-800 text-white py-2 rounded font-bold text-sm hover:bg-slate-900 transition-colors">Mark Present</button>
                        </form>
                        {otpMsg && <p className={`text-xs text-center mt-2 font-bold ${otpMsg.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>{otpMsg.text}</p>}
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-4 border-b bg-slate-50 font-bold text-slate-700 flex items-center gap-2"><CalendarCheck size={18} /> Attendance History</div>
                    <div className="max-h-[400px] overflow-y-auto">
                        {attendanceStats.history.length > 0 ? (
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-100 text-slate-500"><tr><th className="p-3">Date</th><th className="p-3">Event</th><th className="p-3">Status</th></tr></thead>
                                <tbody className="divide-y divide-slate-100">
                                    {attendanceStats.history.map((h, i) => (
                                        <tr key={i} className="hover:bg-slate-50"><td className="p-3">{new Date(h.timestamp).toLocaleDateString()} <span className="text-xs text-slate-400">{new Date(h.timestamp).toLocaleTimeString()}</span></td><td className="p-3 font-medium">{h.eventName}</td><td className="p-3 text-green-600 font-bold flex items-center gap-1"><CheckIcon size={14} /> Present</td></tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : <p className="p-8 text-center text-slate-500 italic">No attendance records found.</p>}
                    </div>
                </div>
            </div>
        );
    }

    // --- LEADERBOARD VIEW ---
    const [leaderboard, setLeaderboard] = useState<any[]>([]);
    useEffect(() => {
        if (currentView === 'leaderboard') {
            apiService.getLeaderboard().then(setLeaderboard).catch(console.error);
        }
    }, [currentView]);

    if (currentView === 'leaderboard') {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden animate-fade-in max-w-4xl mx-auto">
                <div className="p-6 border-b bg-violet-50/50 flex items-center gap-3">
                    <Trophy size={24} className="text-yellow-600" />
                    <h3 className="font-bold text-lg text-slate-800">Top Performers</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider">
                            <tr><th className="p-4">Rank</th><th className="p-4">Student</th><th className="p-4">Dept</th><th className="p-4">Level</th><th className="p-4 text-right">Score</th></tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {leaderboard.map((u, i) => (
                                <tr key={u.id} className={`hover:bg-slate-50 ${u.id === user.id ? 'bg-violet-50' : ''}`}>
                                    <td className="p-4">
                                        {i < 3 ? <span className="text-xl">{['🥇', '🥈', '🥉'][i]}</span> : <span className="font-mono text-slate-400 font-bold">#{i + 1}</span>}
                                    </td>
                                    <td className="p-4 font-bold text-slate-700">{u.name} {u.id === user.id && <span className="text-xs bg-violet-200 text-violet-800 px-2 py-0.5 rounded ml-2">YOU</span>}</td>
                                    <td className="p-4 text-xs font-medium text-slate-500">{u.department}</td>
                                    <td className="p-4"><span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-bold">Lvl {u.currentLevel}</span></td>
                                    <td className="p-4 text-right font-mono font-bold text-green-600">{(u as any).totalScore}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    }

    // --- MATERIALS VIEW ---
    if (currentView === 'materials') {
        const userMaterials = materials; // In future, can filter by user level: materials.filter(m => m.levelId <= user.currentLevel);
        return (
            <div className="space-y-6 animate-fade-in">
                <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2"><BookOpen size={24} className="text-violet-600" /> Learning Resources</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {userMaterials.map(mat => (
                        <a href={mat.url} target="_blank" rel="noreferrer" key={mat.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all hover:-translate-y-1 group">
                            <div className="flex justify-between items-start mb-4">
                                <div className={`p-3 rounded-lg ${mat.type === 'PDF' ? 'bg-red-100 text-red-600' : mat.type === 'VIDEO' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}`}>
                                    {mat.type === 'PDF' ? <FileText size={24} /> : mat.type === 'VIDEO' ? <Video size={24} /> : <ExternalLink size={24} />}
                                </div>
                                <span className="bg-slate-100 text-slate-600 text-xs px-2 py-1 rounded font-bold">Lvl {mat.levelId}</span>
                            </div>
                            <h4 className="font-bold text-slate-800 mb-2 group-hover:text-violet-600 transition-colors line-clamp-2">{mat.title}</h4>
                            <div className="flex items-center gap-1 text-xs text-slate-400 font-medium uppercase tracking-wider">
                                <span>Click to Open</span>
                                <ExternalLink size={10} />
                            </div>
                        </a>
                    ))}
                </div>
                {userMaterials.length === 0 && (
                    <div className="text-center py-12">
                        <div className="bg-slate-100 rounded-full p-4 w-16 h-16 mx-auto flex items-center justify-center mb-4"><BookOpen className="text-slate-400" size={32} /></div>
                        <p className="text-slate-500 italic">No study materials available at the moment.</p>
                    </div>
                )}
            </div>
        );
    }

    // --- BADGES / CERTIFICATES ---
    if (currentView === 'badges') {
        const passedLevelIds = attempts.filter(a => a.passed).map(a => a.levelId);
        const uniquePassedIds = Array.from(new Set(passedLevelIds));

        return (
            <div className="space-y-8 animate-fade-in">
                <div className="fixed -top-[9999px] left-0">
                    <div ref={certRef} className="w-[800px] h-[600px] bg-white border-[20px] border-violet-900 p-10 relative text-center flex flex-col items-center justify-between" style={{ fontFamily: 'serif' }}>
                        <div className="absolute top-0 left-0 w-full h-full opacity-5 bg-slate-100 z-0" />
                        <div className="z-10 w-full">
                            <h1 className="text-3xl font-bold uppercase tracking-wider text-slate-800">BANNARI AMMAN INSTITUTE OF TECHNOLOGY</h1>
                            <h2 className="text-2xl font-bold text-violet-800 mt-2">CODE CIRCLE CLUB</h2>
                            <div className="h-1 w-32 bg-yellow-500 mx-auto mt-4 mb-8" />
                            <h3 className="text-5xl font-bold text-slate-900 mb-6 italic" style={{ fontFamily: 'cursive' }}>Certificate of Completion</h3>
                            <p className="text-xl text-slate-600">This is to certify that</p>
                            <h2 className="text-4xl font-bold text-violet-900 my-4 border-b-2 border-slate-300 inline-block px-8 pb-2">{user.name}</h2>
                            <p className="text-lg text-slate-600">has successfully cleared the assessment for</p>
                            <h3 className="text-2xl font-bold text-slate-800 mt-2">{generatingCertFor || 'Level Completion'}</h3>
                            <p className="text-md text-slate-500 mt-4">Date: {new Date().toLocaleDateString()}</p>
                        </div>
                        <div className="z-10 w-full grid grid-cols-3 gap-4 mt-12 pt-8 border-t border-slate-200">
                            <div><p className="font-bold text-slate-800 italic">Dr. Nandhini K M</p><p className="text-xs text-slate-500 uppercase">Coordinator</p></div>
                            <div><p className="font-bold text-slate-800 italic">Dr. Dhanasekar R</p><p className="text-xs text-slate-500 uppercase">Faculty Head</p></div>
                            <div><p className="font-bold text-slate-800 italic">Dr. Palanisamy C</p><p className="text-xs text-slate-500 uppercase">Principal</p></div>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2"><Medal size={20} className="text-yellow-600" /> Earned Certificates</h4>
                    {uniquePassedIds.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {uniquePassedIds.map(lid => {
                                const lvl = levels.find(l => l.id === lid);
                                return (
                                    <div key={lid} className="border rounded-lg p-4 flex justify-between items-center bg-slate-50">
                                        <div><p className="font-bold text-slate-800">{lvl?.title || `Level ${lid}`}</p><p className="text-xs text-green-600 font-bold">Completed</p></div>
                                        <button onClick={() => downloadCertificate(lvl?.title || `Level ${lid}`)} className="text-violet-600 font-bold text-sm flex items-center gap-1"><Download size={16} /> PDF</button>
                                    </div>
                                )
                            })}
                        </div>
                    ) : <p className="text-slate-500 italic">Complete a level to earn your certificate.</p>}
                </div>
            </div>
        );
    }

    // --- PROFILE VIEW (With Image Upload) ---
    if (currentView === 'profile') {
        const topicStats = getTopicStats();
        return (
            <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="h-32 bg-violet-900 relative">
                        <div className="absolute -bottom-12 left-8 group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                            <div className="w-24 h-24 rounded-full bg-white p-1 shadow-lg overflow-hidden relative">
                                {user.profileImage ? <img src={user.profileImage} className="w-full h-full rounded-full object-cover" /> : <div className="w-full h-full rounded-full bg-violet-100 flex items-center justify-center text-3xl font-bold text-violet-700">{user.name.charAt(0)}</div>}
                                <div className="absolute inset-0 bg-black/50 hidden group-hover:flex items-center justify-center text-white rounded-full"><Camera size={20} /></div>
                            </div>
                            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleProfileUpload} />
                        </div>
                    </div>
                    <div className="pt-16 pb-8 px-8">
                        <div className="flex justify-between items-start">
                            <div><h2 className="text-2xl font-bold text-slate-800">{user.name}</h2><p className="text-slate-500">{user.email}</p></div>
                            <div className="text-right"><div className="text-sm font-bold text-slate-400 uppercase">Roll Number</div><div className="text-lg font-mono text-slate-800">{user.rollNo}</div></div>
                        </div>

                        <div className="mt-6 pt-6 border-t flex gap-4">
                            <div className="flex-1">
                                <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Github Profile</label>
                                <div className="flex items-center border rounded px-3 py-2 bg-slate-50">
                                    <Github size={16} className="text-slate-400 mr-2" />
                                    <input className="bg-transparent outline-none text-sm w-full" placeholder="https://github.com/..." value={socialLinks.github} onChange={e => setSocialLinks({ ...socialLinks, github: e.target.value })} />
                                </div>
                            </div>
                            <div className="flex-1">
                                <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">LinkedIn Profile</label>
                                <div className="flex items-center border rounded px-3 py-2 bg-slate-50">
                                    <Linkedin size={16} className="text-slate-400 mr-2" />
                                    <input className="bg-transparent outline-none text-sm w-full" placeholder="https://linkedin.com/in/..." value={socialLinks.linkedin} onChange={e => setSocialLinks({ ...socialLinks, linkedin: e.target.value })} />
                                </div>
                            </div>
                            <div className="flex items-end">
                                <button onClick={handleSaveSocials} className="bg-violet-600 text-white px-4 py-2 rounded font-bold text-sm h-[38px]">Save</button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Performance Breakdown */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><PieChart size={20} /> Skill Analysis</h3>
                    <div className="space-y-4">
                        {topicStats.length > 0 ? topicStats.map(stat => (
                            <div key={stat.name}>
                                <div className="flex justify-between text-sm mb-1"><span className="font-medium">{stat.name}</span><span className="font-bold">{stat.score}%</span></div>
                                <div className="w-full bg-slate-100 rounded-full h-2"><div className={`h-2 rounded-full ${stat.score > 70 ? 'bg-green-500' : 'bg-orange-500'}`} style={{ width: `${stat.score}%` }} /></div>
                            </div>
                        )) : <p className="text-slate-500 italic">No attempt data available yet.</p>}
                    </div>
                </div>

                {/* Password Change */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
                    <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2"><Lock size={20} /> Security</h3>
                    <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
                        <div><label className="block text-sm font-medium mb-1">Current Password</label><input type="password" required className="w-full p-2 border rounded" value={passData.old} onChange={e => setPassData({ ...passData, old: e.target.value })} /></div>
                        <div><label className="block text-sm font-medium mb-1">New Password</label><input type="password" required className="w-full p-2 border rounded" value={passData.new} onChange={e => setPassData({ ...passData, new: e.target.value })} /></div>
                        <div><label className="block text-sm font-medium mb-1">Confirm New Password</label><input type="password" required className="w-full p-2 border rounded" value={passData.confirm} onChange={e => setPassData({ ...passData, confirm: e.target.value })} /></div>
                        {passMsg && <div className="text-sm text-blue-600">{passMsg}</div>}
                        <button type="submit" className="bg-slate-800 text-white px-6 py-2 rounded font-bold hover:bg-slate-900">Update Password</button>
                    </form>
                </div>
            </div>
        );
    }

    // --- DASHBOARD (Default) ---
    return (
        <div className="space-y-8 animate-fade-in">

            {/* Top Banner with Streak & Study Timer */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 bg-gradient-to-r from-violet-800 to-indigo-900 rounded-xl p-6 text-white flex justify-between items-center shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
                    <div className="z-10">
                        <h2 className="text-2xl font-bold mb-1">Welcome back, {user.name.split(' ')[0]}!</h2>
                        <p className="text-violet-200 text-sm">You're on a <span className="font-bold text-white text-lg">{user.streak || 0} Day Streak</span> 🔥</p>
                    </div>
                    <div className="z-10 text-right">
                        <div className="text-sm opacity-75">Next Goal</div>
                        <div className="font-bold text-xl">Level {user.currentLevel}</div>
                    </div>
                </div>

                {/* Study Timer Widget */}
                <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col items-center justify-center shadow-sm">
                    <div className="flex items-center gap-2 text-slate-500 text-xs font-bold uppercase mb-2"><Timer size={14} /> Study Focus Timer</div>
                    <div className="text-4xl font-mono font-bold text-slate-800 mb-2">{formatTimer(studyTime)}</div>
                    <div className="flex gap-2">
                        <button onClick={() => setIsTimerRunning(!isTimerRunning)} className={`p-2 rounded-full ${isTimerRunning ? 'bg-yellow-100 text-yellow-600' : 'bg-green-100 text-green-600'}`}>{isTimerRunning ? <Pause size={20} /> : <Play size={20} />}</button>
                        <button onClick={() => { setIsTimerRunning(false); setStudyTime(25 * 60); }} className="p-2 rounded-full bg-slate-100 text-slate-600"><RotateCcw size={20} /></button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Notification Center */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 md:col-span-2">
                    <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2"><Bell size={18} /> Notifications</h3>
                    <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                        {notifications.length === 0 && <p className="text-slate-400 italic text-sm">No new notifications.</p>}
                        {notifications.map(n => (
                            <div key={n.id} className="p-3 border rounded-lg bg-slate-50 flex gap-3">
                                <div className="mt-1 text-violet-600"><AlertCircle size={18} /></div>
                                <div>
                                    <h4 className="font-bold text-sm text-slate-800">{n.title}</h4>
                                    <p className="text-xs text-slate-600 mt-1">{n.message}</p>
                                    <p className="text-[10px] text-slate-400 mt-2">{new Date(n.date).toLocaleDateString()}</p>
                                </div>
                            </div>
                        ))}
                        {announcements.map(ann => (
                            <div key={ann.id} className="p-3 border rounded-lg bg-yellow-50 border-yellow-100 flex gap-3">
                                <div className="mt-1 text-yellow-600"><Star size={18} /></div>
                                <div>
                                    <h4 className="font-bold text-sm text-slate-800">{ann.title}</h4>
                                    <p className="text-xs text-slate-600 mt-1">{ann.message}</p>
                                    <p className="text-[10px] text-slate-400 mt-2">Announcement • {new Date(ann.date).toLocaleDateString()}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4"><div className="bg-violet-100 p-3 rounded-full text-violet-600"><Star size={24} /></div><div><p className="text-slate-500 text-sm">Current Level</p><p className="text-2xl font-bold text-slate-800">{user.currentLevel}</p></div></div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4"><div className="bg-yellow-100 p-3 rounded-full text-yellow-600"><Medal size={24} /></div><div><p className="text-slate-500 text-sm">Badges</p><p className="text-2xl font-bold text-slate-800">{user.badges.length}</p></div></div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4"><div className="bg-blue-100 p-3 rounded-full text-blue-600"><PlayCircle size={24} /></div><div><p className="text-slate-500 text-sm">Attempts</p><p className="text-2xl font-bold text-slate-800">{attempts.length}</p></div></div>
                </div>
            </div>

            <div>
                <h3 className="text-lg font-bold text-slate-700 mb-4">Assessments</h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {levels.map((level) => {
                        const isUnlocked = level.id <= user.currentLevel;
                        const isPassed = level.id < user.currentLevel;
                        const canStart = isUnlocked && !isPassed;
                        return (
                            <div key={level.id} className={`p-6 rounded-xl border-2 transition-all ${isUnlocked ? 'bg-white border-slate-200 hover:border-violet-400' : 'bg-slate-50 opacity-75'}`}>
                                <div className="flex justify-between mb-4">
                                    <div><span className="text-xs font-bold text-violet-600 uppercase">{level.category}</span><h4 className="text-xl font-bold text-slate-800">{level.title}</h4></div>
                                    {isUnlocked ? (isPassed ? <CheckIcon className="text-green-600" /> : <Unlock className="text-violet-600" />) : <Lock className="text-slate-400" />}
                                </div>
                                <p className="text-slate-600 mb-6 text-sm">{level.description}</p>
                                <div className="flex gap-2 text-xs text-slate-500 mb-4 font-mono">
                                    <span className="flex items-center gap-1"><Clock size={12} /> {level.durationMinutes}m</span>
                                    <span>•</span>
                                    <span>Pass: {level.passingScore}%</span>
                                </div>
                                <button onClick={() => handleStartLevel(level)} disabled={!canStart} className={`w-full py-3 rounded-lg font-bold ${canStart ? 'bg-violet-600 text-white hover:bg-violet-700' : 'bg-slate-200 text-slate-400'}`}>{isPassed ? 'Completed' : isUnlocked ? 'Start Assessment' : 'Locked'}</button>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};
