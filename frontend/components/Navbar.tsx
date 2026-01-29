import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User } from '../types';
import { User as UserIcon, LogOut } from 'lucide-react';
import { apiService } from '../services/apiService';

interface NavbarProps {
    user: User | null;
    onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ user, onLogout }) => {
    const navigate = useNavigate();

    const handleLogout = () => {
        apiService.logout();
        onLogout();
        navigate('/');
    };

    if (!user) return null;

    const isAdmin = user.role === 'ADMIN';

    return (
        <nav className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-40">
            <div className="max-w-full px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    {/* Logo */}
                    <div className="flex items-center">
                        <Link to={isAdmin ? '/admin' : '/dashboard'} className="flex items-center gap-2">
                            <div className="w-10 h-10 bg-gradient-to-br from-violet-600 to-purple-700 rounded-lg flex items-center justify-center">
                                <span className="text-white font-bold text-xl">CC</span>
                            </div>
                            <span className="text-xl font-bold text-slate-800">Code Circle</span>
                        </Link>
                    </div>

                    {/* User Menu */}
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-violet-100 rounded-full flex items-center justify-center">
                                <UserIcon size={16} className="text-violet-700" />
                            </div>
                            <div className="hidden sm:block">
                                <p className="text-sm font-bold text-slate-800">{user.name}</p>
                                <p className="text-xs text-slate-500">{user.role}</p>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="p-2 hover:bg-red-50 text-slate-600 hover:text-red-600 rounded-lg transition-colors"
                            title="Logout"
                        >
                            <LogOut size={18} />
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};
