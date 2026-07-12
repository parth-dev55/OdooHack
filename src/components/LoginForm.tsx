import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Truck, 
  ShieldCheck, 
  Mail, 
  Lock, 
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
  ArrowLeft 
} from 'lucide-react';
import { User, UserRole } from '../types';
import { useTheme } from './ThemeProvider';

interface LoginFormProps {
  onLogin: (user: User, token: string) => void;
  onNavigateToRegister: () => void;
  onBack?: () => void;
}

export default function LoginForm({ onLogin, onNavigateToRegister, onBack }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('Dispatcher');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { theme, setTheme } = useTheme();

  // Load remembered email
  useEffect(() => {
    const remembered = localStorage.getItem('transitops_remembered_email');
    if (remembered) {
      setEmail(remembered);
      setRememberMe(true);
    }
  }, []);

  // Demo Accounts for Quick Login matching the backend USERS_DB
  const DEMO_ACCOUNTS = [
    {
      email: 'dispatcher@transitops.com',
      password: 'dispatcher123',
      name: 'Alexander Pierce',
      role: 'Dispatcher' as UserRole,
      badgeColor: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    },
    {
      email: 'manager@transitops.com',
      password: 'manager123',
      name: 'Sarah Jenkins',
      role: 'Fleet Manager' as UserRole,
      badgeColor: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    },
    {
      email: 'safety@transitops.com',
      password: 'safety123',
      name: 'John Miller',
      role: 'Safety Officer' as UserRole,
      badgeColor: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    },
    {
      email: 'finance@transitops.com',
      password: 'finance123',
      name: 'Elena Rostova',
      role: 'Financial Analyst' as UserRole,
      badgeColor: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20',
    },
  ];

  const handleDemoClick = (account: typeof DEMO_ACCOUNTS[0]) => {
    setEmail(account.email);
    setPassword(account.password);
    setRole(account.role);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password || !role) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);

    try {
      // 1. Authenticate locally from browser localStorage (VERY IMPORTANT)
      const localUsersStr = localStorage.getItem('transitops_registered_users');
      const registeredUsers = localUsersStr ? JSON.parse(localUsersStr) : [];

      const matchedLocalUser = registeredUsers.find(
        (u: any) => u.email.toLowerCase() === email.toLowerCase().trim() && 
                    u.password === password && 
                    u.role === role
      );

      if (matchedLocalUser) {
        if (rememberMe) {
          localStorage.setItem('transitops_remembered_email', email);
        } else {
          localStorage.removeItem('transitops_remembered_email');
        }

        // Create a mock token for local auth success
        const localToken = `local-jwt-${btoa(JSON.stringify(matchedLocalUser))}`;
        
        onLogin({
          email: matchedLocalUser.email,
          name: matchedLocalUser.name,
          role: matchedLocalUser.role
        }, localToken);
        
        setLoading(false);
        return;
      }

      // 2. Fallback to API endpoint to support full-stack JWT verification & presets
      const response = await axios.post('/api/auth/login', {
        email,
        password,
        role
      });

      const { user, token } = response.data;

      if (rememberMe) {
        localStorage.setItem('transitops_remembered_email', email);
      } else {
        localStorage.removeItem('transitops_remembered_email');
      }

      onLogin(user, token);
    } catch (err: any) {
      console.error(err);
      if (err.response?.status === 423) {
        setError('Account locked after 5 failed attempts.');
      } else {
        setError('Invalid credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--bg-color)] text-[var(--text-color)] overflow-hidden relative">
      
      {/* FLOATING ERROR BOX ON RIGHT SIDE */}
      {error && (
        <div className="fixed top-6 right-6 z-50 max-w-sm w-85 bg-red-950/95 backdrop-blur-md border-2 border-dashed border-red-500 p-4 rounded-xl shadow-2xl text-red-200 animate-in fade-in slide-in-from-right-4 duration-300">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-sm tracking-wide text-white mb-1 uppercase">Error state</h4>
              <p className="text-xs font-semibold text-red-400 flex items-center gap-1.5">
                <span>✖</span> Invalid credentials.
              </p>
              <p className="text-xs text-red-300 font-medium opacity-90">
                Account locked after 5 failed attempts.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* BRANDING & FEATURES (Left Column) */}
      <div className="hidden md:flex lg:w-[50%] flex-col p-10 lg:p-20 relative bg-slate-900 justify-between overflow-hidden shrink-0">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1519003722824-194d4455a60c?ixlib=rb-4.0.3&auto=format&fit=crop&w=2075&q=80')] bg-cover bg-center opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/95 via-slate-900/80 to-amber-900/40 mix-blend-multiply" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(245,158,11,0.08),transparent_60%)]" />

        {/* Top Header */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="p-2 bg-amber-500 rounded-lg shadow-[0_0_15px_rgba(245,158,11,0.4)]">
            <Truck className="w-6 h-6 text-black" />
          </div>
          <span className="text-2xl font-bold text-white font-display tracking-tight">TransitOps</span>
        </div>

        {/* Main Content */}
        <div className="relative z-10 max-w-lg mt-8 lg:mt-12 mb-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-sm font-semibold mb-6">
            <Activity className="w-4 h-4 animate-pulse" />
            <span>JWT &amp; LocalStorage Auth Active</span>
          </div>
          <h1 className="text-3xl lg:text-5xl font-extrabold text-white leading-tight font-display mb-4 lg:mb-6">
            Intelligent Fleet <br className="hidden lg:block"/> &amp; Operations Management
          </h1>
          <p className="text-base text-slate-300 mb-8 lg:mb-10 leading-relaxed max-w-xl">
            Centralized platform for managing the complete lifecycle of transport operations. Automate dispatch, track maintenance, optimize routes, and reduce operational costs.
          </p>

          {/* Feature Grid */}
          <div className="hidden lg:grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <Map className="w-6 h-6 text-amber-400 mb-3" />
              <h3 className="text-white font-semibold mb-1">Fleet Management</h3>
              <p className="text-sm text-slate-400">Real-time GPS tracking and vehicle utilization metrics.</p>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <Users className="w-6 h-6 text-emerald-400 mb-3" />
              <h3 className="text-white font-semibold mb-1">Driver Management</h3>
              <p className="text-sm text-slate-400">Shift scheduling, compliance tracking, and performance.</p>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <Wrench className="w-6 h-6 text-orange-400 mb-3" />
              <h3 className="text-white font-semibold mb-1">Maintenance</h3>
              <p className="text-sm text-slate-400">Predictive servicing and repair cost analysis.</p>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <ShieldCheck className="w-6 h-6 text-amber-500 mb-3" />
              <h3 className="text-white font-semibold mb-1">Secure Operations</h3>
              <p className="text-sm text-slate-400">Role-based access with enterprise-grade JWT security.</p>
            </div>
          </div>
        </div>

        {/* Statistics Footer */}
        <div className="relative z-10 grid grid-cols-3 gap-6 pt-6 lg:pt-8 border-t border-white/10 mt-8 lg:mt-12">
          <div>
            <div className="text-2xl lg:text-3xl font-bold text-white font-display mb-1">500+</div>
            <div className="text-[10px] lg:text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Vehicles</div>
          </div>
          <div>
            <div className="text-2xl lg:text-3xl font-bold text-white font-display mb-1">2,000+</div>
            <div className="text-[10px] lg:text-xs font-semibold text-slate-400 uppercase tracking-wider">Daily Trips</div>
          </div>
          <div>
            <div className="text-2xl lg:text-3xl font-bold text-amber-400 font-display mb-1">98.5%</div>
            <div className="text-[10px] lg:text-xs font-semibold text-slate-400 uppercase tracking-wider">Fleet Availability</div>
          </div>
        </div>
      </div>

      {/* LOGIN FORM (Right Column) */}
      <div className="w-full lg:w-[50%] flex flex-col p-6 sm:p-12 lg:p-16 justify-center relative flex-1">
        
        {/* Back Button Top Left */}
        {onBack && (
          <button 
            onClick={onBack}
            className="absolute top-6 left-6 flex items-center gap-2 text-[var(--text-500)] hover:text-amber-500 transition-colors text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
        )}

        {/* Theme Toggle Top Right */}
        <div className="absolute top-6 right-6 flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
          <button onClick={() => setTheme('light')} className={`p-1.5 rounded-md transition-colors ${theme === 'light' ? 'bg-white shadow text-amber-500' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`} title="Light Theme">
            <Sun className="w-4 h-4" />
          </button>
          <button onClick={() => setTheme('system')} className={`p-1.5 rounded-md transition-colors ${theme === 'system' ? 'bg-white dark:bg-slate-600 shadow text-amber-500' : 'text-slate-400 hover:text-slate-600'}`} title="System Theme">
            <Monitor className="w-4 h-4" />
          </button>
          <button onClick={() => setTheme('dark')} className={`p-1.5 rounded-md transition-colors ${theme === 'dark' ? 'bg-slate-600 shadow text-amber-400' : 'text-slate-400'}`} title="Dark Theme">
            <Moon className="w-4 h-4" />
          </button>
        </div>

        {/* Mobile Logo (hidden on desktop) */}
        <div className="md:hidden flex items-center gap-2 mb-10">
          <div className="p-1.5 bg-amber-500 rounded-lg shadow-sm">
            <Truck className="w-5 h-5 text-black" />
          </div>
          <span className="text-xl font-bold font-display text-[var(--text-color)]">TransitOps</span>
        </div>

        <div className="max-w-md w-full mx-auto space-y-6">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-[var(--text-color)] font-display mb-2">
              Sign In
            </h2>
            <p className="text-sm text-[var(--text-500)]">
              Access the centralized transport operations panel with your role-based account.
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-4">
              
              {/* Email Input (rounded, dark input) */}
              <div>
                <label htmlFor="email-address" className="block text-sm font-semibold text-[var(--text-700)] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-5 h-5" />
                  </div>
                  <input
                    id="email-address"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-11 pr-3.5 py-3 rounded-xl text-sm transition-all bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 outline-none"
                    placeholder="name@transitops.com"
                  />
                </div>
              </div>

              {/* Password Input (rounded, dark input) */}
              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-[var(--text-700)] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-5 h-5" />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-11 pr-3.5 py-3 rounded-xl text-sm transition-all bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 outline-none"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {/* Role Dropdown Labeled "Role (RBAC)" */}
              <div>
                <label htmlFor="role" className="block text-sm font-semibold text-[var(--text-700)] mb-1.5">
                  Role (RBAC)
                </label>
                <div className="relative">
                  <select
                    id="role"
                    name="role"
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="block w-full pl-3.5 pr-10 py-3 rounded-xl text-sm transition-all bg-slate-950 border border-slate-700 text-white focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 outline-none appearance-none cursor-pointer"
                  >
                    <option value="Dispatcher" className="bg-slate-900 text-white">Dispatcher</option>
                    <option value="Fleet Manager" className="bg-slate-900 text-white">Fleet Manager</option>
                    <option value="Safety Officer" className="bg-slate-900 text-white">Safety Officer</option>
                    <option value="Financial Analyst" className="bg-slate-900 text-white">Financial Analyst</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400">
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </div>

            {/* Remember me & Forgot Password */}
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 text-amber-500 focus:ring-amber-500 border-slate-700 bg-slate-950 rounded cursor-pointer"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-[var(--text-600)] cursor-pointer select-none font-medium">
                  Remember me
                </label>
              </div>

              <div className="text-sm">
                <a href="#" className="font-semibold text-amber-500 hover:text-amber-400 transition-colors">
                  Forgot password?
                </a>
              </div>
            </div>

            {/* Large rounded orange/amber Sign In button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="group relative w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl text-sm font-extrabold text-slate-950 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 transition-all shadow-lg shadow-amber-500/20 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? 'Authenticating...' : 'Sign In'}
                {!loading && <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
              </button>
            </div>
          </form>

          {/* Quick Demo Access Options */}
          <div className="pt-4 border-t border-slate-200 dark:border-white/10">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-500)] uppercase tracking-wider mb-3">
              <ShieldCheck className="w-4 h-4 text-amber-500" />
              <span>Select Role Persona (Auto-Fill)</span>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.role}
                  type="button"
                  onClick={() => handleDemoClick(account)}
                  className="flex flex-col p-2.5 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 transition-all text-left cursor-pointer"
                >
                  <span className="text-xs font-extrabold text-[var(--text-800)] truncate">{account.name}</span>
                  <span className="text-[10px] text-[var(--text-500)] font-mono truncate">{account.email}</span>
                  <span className="text-[9px] mt-1 font-bold text-amber-500">{account.role}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Switch to Register link */}
          <div className="pt-4 text-center border-t border-slate-200 dark:border-white/10">
            <button
              onClick={onNavigateToRegister}
              className="text-sm font-semibold text-amber-500 hover:text-amber-400 transition-colors"
            >
              Don't have an account? Sign Up
            </button>
          </div>

          {/* Bottom Info: Access scoped by role */}
          <div className="pt-4 border-t border-slate-200 dark:border-white/10 text-xs text-[var(--text-500)] space-y-2">
            <p className="font-semibold text-[var(--text-600)]">Access is scoped by role after login:</p>
            <ul className="space-y-1 pl-1 list-none font-medium">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                <span><strong className="text-[var(--text-700)]">Fleet Manager</strong> → Fleet, Maintenance</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                <span><strong className="text-[var(--text-700)]">Dispatcher</strong> → Dashboard, Trips</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                <span><strong className="text-[var(--text-700)]">Safety Officer</strong> → Drivers, Compliance</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                <span><strong className="text-[var(--text-700)]">Financial Analyst</strong> → Fuel &amp; Expenses, Analytics</span>
              </li>
            </ul>
          </div>

          <div className="pt-2 text-center">
            <p className="text-[10px] text-[var(--text-400)] font-mono">
              &copy; {new Date().getFullYear()} TransitOps Inc. JWT Session Mode v2.4
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
