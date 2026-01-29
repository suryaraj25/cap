import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Auth } from './components/Auth';
import { StudentDashboard } from './components/StudentDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { User } from './types';
import { apiService } from './services/apiService';
import { Home, Trophy, BookOpen, User as UserIcon, Calendar, BarChart2, Users as UsersIcon, Settings, Layers, Activity, Bell } from 'lucide-react';

function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    const session = apiService.checkSession();
    if (session) {
      setCurrentUser(session);
    }
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  const handleRefreshUser = async () => {
    if (currentUser) {
      try {
        const allUsers = await apiService.getUsers();
        const updated = allUsers.find((u) => u.id === currentUser.id);
        if (updated) {
          setCurrentUser(updated);
          localStorage.setItem('session', JSON.stringify(updated));
        }
      } catch (e) {
        console.error('Failed to refresh user:', e);
      }
    }
  };

  // Protected Route Component
  const ProtectedRoute: React.FC<{ children: React.ReactElement; adminOnly?: boolean }> = ({
    children,
    adminOnly = false
  }) => {
    if (!currentUser) {
      return <Navigate to="/" replace />;
    }

    if (adminOnly && currentUser.role !== 'ADMIN') {
      return <Navigate to="/dashboard" replace />;
    }

    return children;
  };

  // Student Layout with Sidebar
  const StudentLayout: React.FC = () => {
    const sidebarItems = [
      { to: '/dashboard', icon: Home, label: 'Overview' },
      { to: '/profile', icon: UserIcon, label: 'Profile' },
      { to: '/attendance', icon: Calendar, label: 'Attendance' },
      { to: '/leaderboard', icon: Trophy, label: 'Leaderboard' },
      { to: '/materials', icon: BookOpen, label: 'Materials' },
    ];

    return (
      <div className="flex">
        <Sidebar items={sidebarItems} />
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    );
  };

  // Admin Layout with Sidebar
  const AdminLayout: React.FC = () => {
    const sidebarItems = [
      { to: '/admin', icon: BarChart2, label: 'Analytics' },
      { to: '/admin/users', icon: UsersIcon, label: 'Users' },
      { to: '/admin/assessments', icon: Layers, label: 'Assessments' },
      { to: '/admin/attendance', icon: Calendar, label: 'Attendance' },
      { to: '/admin/materials', icon: BookOpen, label: 'Materials' },
      { to: '/admin/announcements', icon: Bell, label: 'Announcements' },
      { to: '/admin/logs', icon: Activity, label: 'Activity Logs' },
      { to: '/admin/settings', icon: Settings, label: 'Settings' },
    ];

    return (
      <div className="flex">
        <Sidebar items={sidebarItems} />
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    );
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50">
        <Navbar user={currentUser} onLogout={handleLogout} />

        <Routes>
          {/* Public Route */}
          <Route
            path="/"
            element={
              currentUser ? (
                <Navigate to={currentUser.role === 'ADMIN' ? '/admin' : '/dashboard'} replace />
              ) : (
                <Auth onLogin={handleLogin} />
              )
            }
          />

          {/* Student Routes with Sidebar */}
          <Route element={<ProtectedRoute><StudentLayout /></ProtectedRoute>}>
            <Route
              path="/dashboard"
              element={
                <StudentDashboard
                  user={currentUser!}
                  refreshUser={handleRefreshUser}
                  currentView="overview"
                />
              }
            />
            <Route
              path="/profile"
              element={
                <StudentDashboard
                  user={currentUser!}
                  refreshUser={handleRefreshUser}
                  currentView="profile"
                />
              }
            />
            <Route
              path="/attendance"
              element={
                <StudentDashboard
                  user={currentUser!}
                  refreshUser={handleRefreshUser}
                  currentView="attendance"
                />
              }
            />
            <Route
              path="/leaderboard"
              element={
                <StudentDashboard
                  user={currentUser!}
                  refreshUser={handleRefreshUser}
                  currentView="leaderboard"
                />
              }
            />
            <Route
              path="/materials"
              element={
                <StudentDashboard
                  user={currentUser!}
                  refreshUser={handleRefreshUser}
                  currentView="materials"
                />
              }
            />
          </Route>

          {/* Admin Routes with Sidebar */}
          <Route element={<ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>}>
            <Route
              path="/admin"
              element={
                <AdminDashboard
                  currentUser={currentUser!}
                  currentView="analytics"
                />
              }
            />
            <Route
              path="/admin/users"
              element={
                <AdminDashboard
                  currentUser={currentUser!}
                  currentView="users"
                />
              }
            />
            <Route
              path="/admin/assessments"
              element={
                <AdminDashboard
                  currentUser={currentUser!}
                  currentView="assessments"
                />
              }
            />
            <Route
              path="/admin/attendance"
              element={
                <AdminDashboard
                  currentUser={currentUser!}
                  currentView="attendance"
                />
              }
            />
            <Route
              path="/admin/materials"
              element={
                <AdminDashboard
                  currentUser={currentUser!}
                  currentView="materials"
                />
              }
            />
            <Route
              path="/admin/announcements"
              element={
                <AdminDashboard
                  currentUser={currentUser!}
                  currentView="announcements"
                />
              }
            />
            <Route
              path="/admin/logs"
              element={
                <AdminDashboard
                  currentUser={currentUser!}
                  currentView="logs"
                />
              }
            />
            <Route
              path="/admin/settings"
              element={
                <AdminDashboard
                  currentUser={currentUser!}
                  currentView="settings"
                />
              }
            />
          </Route>

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
