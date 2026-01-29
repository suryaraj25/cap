import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../../types';
import { LogOut, LayoutDashboard, ShieldCheck, Trophy, User as UserIcon, CalendarCheck, FileText, Book, BarChart2, Moon, Sun, Settings, Paperclip, Activity, FileSpreadsheet } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  user: User;
  onLogout: () => void;
  title?: string;
  currentView: string;
  onNavigate: (view: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, user, onLogout, title, currentView, onNavigate }) => {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if(darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [darkMode]);

  const NavItem = ({ view, label, icon: Icon }: { view: string, label: string, icon: any }) => (
    <button 
      onClick={() => onNavigate(view)}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left font-medium
        ${currentView === view 
            ? 'bg-violet-800 text-white shadow-lg shadow-violet-900/50' 
            : 'text-violet-200 hover:bg-violet-800/30 hover:text-white'}`}
    >
      <Icon size={18} />
      <span>{label}</span>
    </button>
  );

  return (
    <div className={`min-h-screen flex transition-colors duration-300 print:block print:h-auto print:bg-white ${darkMode ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-800'}`}>
      {/* Sidebar - Hidden on Print */}
      <aside className={`w-64 flex-shrink-0 hidden md:flex flex-col border-r transition-colors duration-300 print:hidden
        ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-violet-900 border-violet-800 text-white'}`}>
        
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-8 h-8 text-violet-400" />
            <h1 className="text-2xl font-extrabold tracking-tight text-white">C-CAP</h1>
          </div>
          <p className="text-xs text-violet-300 mt-1 uppercase tracking-widest font-semibold">Assessment Portal</p>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {user.role === UserRole.ADMIN ? (
            <>
              <p className="px-4 py-2 text-xs font-bold text-violet-400 uppercase tracking-wider">Management</p>
              <NavItem view="analytics" label="Dashboard" icon={LayoutDashboard} />
              <NavItem view="users" label="Student Directory" icon={UserIcon} />
              <NavItem view="assessments" label="Assessments" icon={ShieldCheck} />
              <NavItem view="materials" label="Study Materials" icon={Paperclip} />
              <NavItem view="attendance" label="Club Attendance" icon={CalendarCheck} />
              <p className="px-4 py-2 text-xs font-bold text-violet-400 uppercase tracking-wider mt-4">Insights</p>
              <NavItem view="reports" label="Reports" icon={FileText} />
              <NavItem view="logs" label="System Logs" icon={Activity} />
              <NavItem view="leaderboard" label="Global Ranking" icon={BarChart2} />
              <NavItem view="announcements" label="Announcements" icon={Book} />
              <p className="px-4 py-2 text-xs font-bold text-violet-400 uppercase tracking-wider mt-4">System</p>
              <NavItem view="settings" label="Portal Settings" icon={Settings} />
            </>
          ) : (
             <>
              <p className="px-4 py-2 text-xs font-bold text-violet-400 uppercase tracking-wider">Learning</p>
              <NavItem view="dashboard" label="Assessments" icon={LayoutDashboard} />
              <NavItem view="materials" label="Study Materials" icon={Book} />
              <p className="px-4 py-2 text-xs font-bold text-violet-400 uppercase tracking-wider mt-4">Progress</p>
              <NavItem view="attendance" label="My Attendance" icon={CalendarCheck} />
              <NavItem view="badges" label="Achievements" icon={Trophy} />
              <NavItem view="leaderboard" label="Leaderboard" icon={BarChart2} />
              <p className="px-4 py-2 text-xs font-bold text-violet-400 uppercase tracking-wider mt-4">Account</p>
              <NavItem view="profile" label="My Profile" icon={Settings} />
             </>
          )}
        </nav>

        <div className="p-4 border-t border-white/10 bg-black/10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-violet-600 flex items-center justify-center font-bold text-lg text-white shadow-inner overflow-hidden">
              {user.profileImage ? (
                  <img src={user.profileImage} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                  user.name.charAt(0)
              )}
            </div>
            <div className="overflow-hidden">
              <p className="font-bold text-sm truncate text-white">{user.name}</p>
              <p className="text-xs text-violet-300 truncate font-mono">{user.role}</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white p-2 rounded-lg transition-colors text-sm font-medium"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto flex flex-col h-screen print:overflow-visible print:h-auto print:block">
        {/* Header - Hidden on Print */}
        <header className={`border-b px-4 md:px-8 py-4 flex justify-between items-center sticky top-0 z-20 backdrop-blur-md print:hidden
            ${darkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-slate-200'}`}>
            
            <div className="flex items-center gap-4">
                 <div className="md:hidden flex items-center gap-2">
                     <ShieldCheck className="w-6 h-6 text-violet-600" />
                     <span className="font-bold text-violet-900">C-CAP</span>
                 </div>
                 <h2 className={`text-xl font-bold hidden md:block ${darkMode ? 'text-white' : 'text-slate-800'}`}>{title}</h2>
            </div>

            <div className="flex items-center gap-4">
                <button 
                    onClick={() => setDarkMode(!darkMode)}
                    className={`p-2 rounded-full transition-colors ${darkMode ? 'bg-slate-800 text-yellow-400' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                    {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                </button>
                <div className="md:hidden">
                    <button onClick={onLogout} className="text-slate-500">
                        <LogOut size={20} />
                    </button>
                </div>
            </div>
        </header>
        
        {/* Content Body */}
        <div className="flex-1 p-4 md:p-8 overflow-y-auto print:overflow-visible print:h-auto print:p-0">
           <div className="max-w-7xl mx-auto print:max-w-none print:w-full">
              {children}
           </div>
           
           <div className={`mt-12 pt-6 border-t text-center text-xs print:hidden ${darkMode ? 'border-slate-800 text-slate-600' : 'border-slate-200 text-slate-400'}`}>
                <p>&copy; {new Date().getFullYear()} Code Circle Assessment Portal. BIT Sathyamangalam.</p>
           </div>
        </div>
      </main>
    </div>
  );
};