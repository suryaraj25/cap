import React, { useState } from 'react';
import { apiService } from '../services/apiService';
import { User } from '../types';
import { ShieldCheck, ArrowRight, BookOpen, GraduationCap, Mail, Lock, Phone, Hash, User as UserIcon, Building, Calendar } from 'lucide-react';

interface AuthProps {
  onLogin: (user: User) => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');

  // Login State
  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');

  // Register State
  const [formData, setFormData] = useState({
    name: '',
    rollNo: '',
    department: '',
    email: '',
    year: '1',
    phoneNumber: '',
    password: '',
    confirmPassword: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      if (isLogin) {
        const user = await apiService.login(loginId.trim(), loginPass.trim());
        if (user) {
          onLogin(user);
        } else {
          setError('Invalid Credentials. Please check your ID/Email and Password.');
        }
      } else {
        // Validation
        if (formData.password !== formData.confirmPassword) {
          setError("Passwords do not match.");
          return;
        }
        if (!formData.rollNo.startsWith('7376')) {
          setError("Roll Number must start with 7376.");
          return;
        }
        if (!formData.email.endsWith('@bitsathy.ac.in')) {
          setError("Email must be a valid @bitsathy.ac.in address.");
          return;
        }

        // Check if user exists (Optional: relying on backend error would be better but keeping check)
        const existingEmail = await apiService.getUserByEmail(formData.email);
        if (existingEmail) {
          setError("User with this Email already exists.");
          return;
        }

        const newUser = await apiService.createUser({
          name: formData.name,
          email: formData.email,
          rollNo: formData.rollNo,
          department: formData.department,
          year: formData.year,
          phoneNumber: formData.phoneNumber,
          password: formData.password
        });

        // Auto login
        await apiService.login(newUser.email, newUser.password!);
        onLogin(newUser);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'An error occurred');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-900 via-slate-900 to-black p-4 md:p-8">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-violet-600/20 rounded-full blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl flex overflow-hidden max-w-6xl w-full z-10 min-h-[600px] transition-all duration-500">

        {/* Left Side - Brand & Info */}
        <div className="hidden lg:flex flex-col justify-between w-5/12 bg-gradient-to-br from-violet-800 to-indigo-900 text-white p-12 relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=2070&auto=format&fit=crop')] opacity-10 bg-cover bg-center mix-blend-overlay"></div>

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-8">
              <div className="bg-white/10 p-2 rounded-lg backdrop-blur-sm border border-white/20">
                <ShieldCheck size={32} className="text-yellow-400" />
              </div>
              <span className="font-bold tracking-widest text-sm uppercase text-violet-200">Bannari Amman Institute of Technology</span>
            </div>

            <h1 className="text-6xl font-black mb-6 leading-tight">
              C-CAP<br />
              <span className="text-3xl font-light text-violet-200">Assessment Portal</span>
            </h1>

            <p className="text-violet-100 text-lg leading-relaxed max-w-md opacity-90">
              The Code Circle Assessment Platform. Secure, intelligent, and real-time performance tracking for the next generation of engineers.
            </p>
          </div>

          <div className="relative z-10 space-y-4">
            <div className="flex items-center gap-4 text-sm font-medium text-violet-200">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center"><BookOpen size={18} /></div>
              <span>Adaptive Learning Assessments</span>
            </div>
            <div className="flex items-center gap-4 text-sm font-medium text-violet-200">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center"><ShieldCheck size={18} /></div>
              <span>Anti-Cheat Security</span>
            </div>
          </div>
        </div>

        {/* Right Side - Auth Form */}
        <div className="w-full lg:w-7/12 p-8 md:p-16 flex flex-col justify-center bg-white relative">
          <div className="max-w-md mx-auto w-full">
            <div className="mb-10 text-center lg:text-left">
              <h2 className="text-3xl font-bold text-slate-900 mb-2">
                {isLogin ? 'Welcome Back' : 'Create Account'}
              </h2>
              <p className="text-slate-500">
                {isLogin ? 'Please enter your details to sign in.' : 'Join the platform to start your journey.'}
              </p>
            </div>

            {error && (
              <div className="mb-6 bg-red-50 border-l-4 border-red-500 text-red-600 px-4 py-3 rounded-r-lg text-sm flex items-center gap-2 animate-fade-in">
                <ShieldCheck size={16} />
                <span className="font-medium">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {isLogin ? (
                <div className="space-y-5 animate-fade-in">
                  <div className="group">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">Identity</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <UserIcon className="h-5 w-5 text-slate-400 group-focus-within:text-violet-600 transition-colors" />
                      </div>
                      <input
                        type="text"
                        required
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:bg-white focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all"
                        placeholder="Roll No / Email / Admin ID"
                        value={loginId}
                        onChange={(e) => setLoginId(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="group">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">Password</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-slate-400 group-focus-within:text-violet-600 transition-colors" />
                      </div>
                      <input
                        type="password"
                        required
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:bg-white focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all"
                        placeholder="••••••••"
                        value={loginPass}
                        onChange={(e) => setLoginPass(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Name</label>
                    <input type="text" name="name" required className="w-full px-4 py-2 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-violet-500 outline-none" placeholder="John Doe" onChange={handleInputChange} />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Roll Number</label>
                    <div className="relative">
                      <Hash className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                      <input type="text" name="rollNo" required className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-violet-500 outline-none" placeholder="7376..." onChange={handleInputChange} />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Department</label>
                    <div className="relative">
                      <Building className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                      <select name="department" required className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-violet-500 outline-none appearance-none" onChange={handleInputChange} defaultValue="">
                        <option value="" disabled>Select</option>
                        {["CSE", "IT", "ECE", "EEE", "MECH", "CIVIL", "AIDS", "CSBS"].map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">College Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                      <input type="email" name="email" required className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-violet-500 outline-none" placeholder="name@bitsathy.ac.in" onChange={handleInputChange} />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Phone</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                      <input type="tel" name="phoneNumber" required className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-violet-500 outline-none" placeholder="98765..." onChange={handleInputChange} />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Year</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                      <select name="year" required className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-violet-500 outline-none appearance-none" onChange={handleInputChange}>
                        <option value="1">1st Year</option>
                        <option value="2">2nd Year</option>
                        <option value="3">3rd Year</option>
                        <option value="4">4th Year</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Password</label>
                    <input type="password" name="password" required className="w-full px-4 py-2 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-violet-500 outline-none" placeholder="******" onChange={handleInputChange} />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Confirm</label>
                    <input type="password" name="confirmPassword" required className="w-full px-4 py-2 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-violet-500 outline-none" placeholder="******" onChange={handleInputChange} />
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-violet-200 transition-all hover:scale-[1.02] flex items-center justify-center gap-2 mt-6 active:scale-95"
              >
                {isLogin ? 'Sign In to Portal' : 'Register Account'}
                <ArrowRight size={20} />
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col items-center gap-4">
              <button
                onClick={() => { setIsLogin(!isLogin); setError(''); }}
                className="text-sm font-medium text-slate-600 hover:text-violet-700 transition-colors"
              >
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <span className="font-bold underline decoration-2 decoration-violet-200 hover:decoration-violet-600">
                  {isLogin ? 'Register Now' : 'Sign In'}
                </span>
              </button>

              {isLogin && (
                <button
                  onClick={() => { if (confirm('Wait! This will delete ALL local storage data. Are you sure?')) { localStorage.clear(); window.location.reload(); } }}
                  className="text-xs text-slate-300 hover:text-red-400 transition-colors"
                >
                  System Reset (Debug)
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};