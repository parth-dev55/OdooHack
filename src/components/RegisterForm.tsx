import React, { useState, useEffect } from 'react';
import { 
  Truck, 
  ShieldCheck, 
  Mail, 
  Lock, 
  User as UserIcon,
  AlertCircle, 
  ChevronRight, 
  ChevronDown,
  Activity, 
  Map, 
  Users, 
  Wrench, 
  Moon, 
  Sun, 
  Monitor, 
  ArrowLeft,
  CheckCircle2
} from 'lucide-react';
import { UserRole } from '../types';
import { useTheme } from './ThemeProvider';

interface RegisterFormProps {
  onNavigateToLogin: () => void;
  onBack?: () => void;
}

export default function RegisterForm({ onNavigateToLogin, onBack }: RegisterFormProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>('Dispatcher');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const { theme, setTheme } = useTheme();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    // Field checks
    if (!fullName || !email || !password || !confirmPassword || !role) {
      setError('All fields are required.');
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    // Password validation
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    // Match passwords
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    // Terms check
    if (!agreeTerms) {
      setError('You must agree to the terms and conditions.');
      return;
    }

    setLoading(true);

    try {
      // Fetch current registered users from localStorage
      const localUsersStr = localStorage.getItem('transitops_registered_users');
      const registeredUsers = localUsersStr ? JSON.parse(localUsersStr) : [];

      // Check if email already exists
      const emailExists = registeredUsers.some(
        (u: any) => u.email.toLowerCase() === email.toLowerCase().trim()
      );

      if (emailExists) {
        setError('User already exists');
        setLoading(false);
        return;
      }

      // Add new user
      const newUser = {
        name: fullName,
        email: email.trim(),
        password,
        role
      };

      registeredUsers.push(newUser);
      localStorage.setItem('transitops_registered_users', JSON.stringify(registeredUsers));

      setSuccessMsg('Account created successfully! Redirecting to login...');
      
      // Auto redirect to login after 2.5 seconds
      setTimeout(() => {
        onNavigateToLogin();
      }, 2500);

    } catch (err) {
      console.error(err);
      setError('An error occurred while creating your account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--bg-color)] text-[var(--text-color)] overflow-hidden relative">
      
      {/* FLOATING SUCCESS TOAST */}
      {successMsg && (
        <div className="fixed top-6 right-6 z-50 max-w-sm w-85 bg-emerald-950/95 backdrop-blur-md border border-emerald-500 p-4 rounded-xl shadow-2xl text-emerald-200 animate-bounce">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <h4 className="font-bold text-sm tracking-wide text-white">Registration Success!</h4>
              <p className="text-xs text-emerald-300 font-medium">{successMsg}</p>
            </div>
          </div>
        </div>
      )}

      {/* FLOATING ERROR BOX ON RIGHT SIDE */}
      {error && (
        <div className="fixed top-6 right-6 z-50 max-w-sm w-80 bg-red-950/95 backdrop-blur-md border-2 border-dashed border-red-500 p-4 rounded-xl shadow-2xl text-red-200 animate-in fade-in slide-in-from-right-4 duration-300">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-sm tracking-wide text-white mb-1 uppercase">Error state</h4>
              <p className="text-xs font-semibold text-red-400 flex items-center gap-1.5">
                <span>✖</span> {error}
              </p>
              <p className="text-xs text-red-300 font-medium opacity-90">
                Please review your entries.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* BRANDING PANEL (Left Side - LIGHT background as requested) */}
      <div className="hidden md:flex lg:w-[50%] flex-col p-10 lg:p-20 relative bg-slate-50 dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 justify-between overflow-hidden shrink-0">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-50/20 via-white to-amber-50/10 dark:from-slate-900/10 dark:via-slate-900/30 dark:to-amber-900/10" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,_rgba(6,182,212,0.05),transparent_50%)]" />

        {/* Top Header */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="p-2.5 bg-amber-500 rounded-xl shadow-[0_4px_12px_rgba(245,158,11,0.2)]">
            <Truck className="w-6 h-6 text-slate-950" />
          </div>
          <div>
            <span className="text-2xl font-bold text-slate-950 dark:text-white font-display tracking-tight">TransitOps</span>
            <p className="text-[10px] text-amber-600 dark:text-amber-400 font-bold uppercase tracking-widest">Smart Transport Operations Platform</p>
          </div>
        </div>

        {/* Main Branding Information */}
        <div className="relative z-10 max-w-lg mt-12 mb-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-100 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-700 dark:text-amber-400 text-xs font-semibold">
            <Activity className="w-4 h-4 text-amber-500" />
            <span>Empower fleet managers &amp; dispatchers</span>
          </div>
          <h1 className="text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white leading-tight font-display">
            Start Optimizing Your Logistics Today.
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Create an enterprise account and unlock tailored user experiences. Get dynamic role-based controls suited precisely for your daily operations dashboard.
          </p>

          {/* Feature highlights */}
          <div className="space-y-4 pt-4">
            <div className="flex items-start gap-3.5">
              <div className="p-1 rounded-lg bg-cyan-100 dark:bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 mt-0.5">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-800 dark:text-white">Strict RBAC Compliance</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">Security permissions are tailored uniquely according to your role.</p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <div className="p-1 rounded-lg bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mt-0.5">
                <Map className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-800 dark:text-white">Live Operations Sync</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">All data is kept synchronized securely within your local system storage.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Branding Footer */}
        <div className="relative z-10 pt-6 border-t border-slate-200 dark:border-white/10 mt-12 text-xs text-slate-400">
          <p>&copy; TransitOps Systems. Designed for next-gen transportation fleets.</p>
        </div>
      </div>

      {/* REGISTRATION FORM (Right Side) */}
      <div className="w-full lg:w-[50%] flex flex-col p-6 sm:p-12 lg:p-16 justify-center relative flex-1">
        
        {/* Back Button Top Left */}
        {onBack && (
          <button 
            onClick={onBack}
            className="absolute top-6 left-6 flex items-center gap-2 text-slate-500 hover:text-amber-500 transition-colors text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
        )}

        {/* Theme Toggle Top Right */}
        <div className="absolute top-6 right-6 flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
          <button onClick={() => setTheme('light')} className={`p-1.5 rounded-md transition-colors ${theme === 'light' ? 'bg-white shadow text-amber-500' : 'text-slate-400 hover:text-slate-600'}`} title="Light Theme">
            <Sun className="w-4 h-4" />
          </button>
          <button onClick={() => setTheme('system')} className={`p-1.5 rounded-md transition-colors ${theme === 'system' ? 'bg-white dark:bg-slate-600 shadow text-amber-500' : 'text-slate-400 hover:text-slate-600'}`} title="System Theme">
            <Monitor className="w-4 h-4" />
          </button>
          <button onClick={() => setTheme('dark')} className={`p-1.5 rounded-md transition-colors ${theme === 'dark' ? 'bg-slate-600 shadow text-amber-400' : 'text-slate-400'}`} title="Dark Theme">
            <Moon className="w-4 h-4" />
          </button>
        </div>

        {/* Mobile Title */}
        <div className="md:hidden flex items-center gap-2 mb-8">
          <div className="p-1.5 bg-amber-500 rounded-lg shadow-sm">
            <Truck className="w-5 h-5 text-black" />
          </div>
          <span className="text-xl font-bold font-display text-slate-900 dark:text-white">TransitOps</span>
        </div>

        <div className="max-w-md w-full mx-auto space-y-6">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white font-display mb-2">
              Create Account
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Sign up today and optimize your transportation logistics pipeline.
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            
            {/* Full Name Input */}
            <div>
              <label htmlFor="fullName" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <UserIcon className="w-5 h-5" />
                </div>
                <input
                  id="fullName"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="block w-full pl-11 pr-3.5 py-3 rounded-xl text-sm transition-all bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 outline-none"
                  placeholder="John Miller"
                />
              </div>
            </div>

            {/* Email Input */}
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-11 pr-3.5 py-3 rounded-xl text-sm transition-all bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 outline-none"
                  placeholder="name@transitops.com"
                />
              </div>
            </div>

            {/* Password Inputs Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="pass" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-5 h-5" />
                  </div>
                  <input
                    id="pass"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-11 pr-3.5 py-3 rounded-xl text-sm transition-all bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 outline-none"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="confirmPass" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-5 h-5" />
                  </div>
                  <input
                    id="confirmPass"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="block w-full pl-11 pr-3.5 py-3 rounded-xl text-sm transition-all bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 outline-none"
                    placeholder="••••••••"
                  />
                </div>
              </div>
            </div>

            {/* Role Dropdown */}
            <div>
              <label htmlFor="reg-role" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Role (Dropdown - RBAC)
              </label>
              <div className="relative">
                <select
                  id="reg-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="block w-full pl-3.5 pr-10 py-3 rounded-xl text-sm transition-all bg-slate-950 border border-slate-700 text-white focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 outline-none appearance-none cursor-pointer font-medium"
                >
                  <option value="Fleet Manager">Fleet Manager</option>
                  <option value="Dispatcher">Dispatcher</option>
                  <option value="Safety Officer">Safety Officer</option>
                  <option value="Financial Analyst">Financial Analyst</option>
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400">
                  <ChevronDown className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Terms and conditions checkbox */}
            <div className="flex items-center pt-2">
              <input
                id="agree-terms"
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="h-4 w-4 text-amber-500 focus:ring-amber-500 border-slate-700 bg-slate-950 rounded cursor-pointer"
              />
              <label htmlFor="agree-terms" className="ml-2 block text-sm text-slate-600 dark:text-slate-400 cursor-pointer select-none font-medium">
                I agree to terms &amp; conditions
              </label>
            </div>

            {/* Large rounded amber Create Account button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="group relative w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl text-sm font-extrabold text-slate-950 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 transition-all shadow-lg shadow-amber-500/20 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating Account...' : 'Create Account'}
                {!loading && <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
              </button>
            </div>
          </form>

          {/* Already have account link */}
          <div className="pt-4 text-center border-t border-slate-200 dark:border-white/10">
            <button
              onClick={onNavigateToLogin}
              className="text-sm font-semibold text-amber-500 hover:text-amber-400 transition-colors"
            >
              Already have an account? Sign In
            </button>
          </div>

          {/* Access permissions overview */}
          <div className="pt-4 text-xs text-slate-400 dark:text-slate-500 space-y-1">
            <p className="font-bold uppercase tracking-wider text-[10px] text-slate-500">Access Overview After Signup:</p>
            <p>• Fleet Manager logs into Fleet Dashboard.</p>
            <p>• Dispatcher logs into Dispatch Dashboard.</p>
            <p>• Safety Officer logs into Safety Compliance Dashboard.</p>
            <p>• Financial Analyst logs into Finance &amp; Analytics Dashboard.</p>
          </div>

        </div>
      </div>

    </div>
  );
}
