import React, { useState } from 'react';
import { Truck, ShieldCheck, Mail, Lock, AlertCircle, CheckCircle2, ChevronRight, Activity, Map, Users, Wrench, Moon, Sun, Monitor, ArrowLeft } from 'lucide-react';
import { User, UserRole } from '../types';
import { useTheme } from './ThemeProvider';

interface LoginFormProps {
  onLogin: (user: User) => void;
  onBack?: () => void;
}

export default function LoginForm({ onLogin, onBack }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { theme, setTheme } = useTheme();

  // Demo Accounts for Quick Login
  const DEMO_ACCOUNTS = [
    {
      email: 'admin@transitops.com',
      password: 'admin123',
      name: 'Alexander Pierce',
      role: 'Admin' as UserRole,
      badgeColor: 'bg-cyan-500/10 text-cyan-500 border-cyan-500/20',
    },
    {
      email: 'dispatch@transitops.com',
      password: 'dispatch123',
      name: 'Sarah Jenkins',
      role: 'Dispatcher' as UserRole,
      badgeColor: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    },
    {
      email: 'operator@transitops.com',
      password: 'operator123',
      name: 'John Miller',
      role: 'Operator' as UserRole,
      badgeColor: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
    },
  ];

  const handleDemoClick = (account: typeof DEMO_ACCOUNTS[0]) => {
    setEmail(account.email);
    setPassword(account.password);
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);

    // Simulate authenticating
    setTimeout(() => {
      const match = DEMO_ACCOUNTS.find(
        (acc) => acc.email.toLowerCase() === email.toLowerCase() && acc.password === password
      );

      if (match) {
        onLogin({
          email: match.email,
          name: match.name,
          role: match.role,
          region: match.role === 'Dispatcher' ? 'North America' : undefined,
        });
      } else {
        setError('Invalid email or password. Try using one of the quick access demo accounts.');
      }
      setLoading(false);
    }, 600);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--bg-color)] text-[var(--text-color)] overflow-hidden">
      
      {/* BRANDING & FEATURES (Hidden on mobile, Top on tablet, Left on desktop) */}
      <div className="hidden md:flex lg:w-[60%] flex-col p-10 lg:p-20 relative bg-slate-900 justify-between overflow-hidden">
        {/* Decorative Background */}
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1519003722824-194d4455a60c?ixlib=rb-4.0.3&auto=format&fit=crop&w=2075&q=80')] bg-cover bg-center opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/95 via-slate-900/80 to-cyan-900/90 mix-blend-multiply" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(6,182,212,0.15),transparent_60%)]" />

        {/* Top Header */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="p-2 bg-cyan-500 rounded-lg shadow-[0_0_15px_rgba(6,182,212,0.5)]">
            <Truck className="w-6 h-6 text-black" />
          </div>
          <span className="text-2xl font-bold text-white font-display tracking-tight">TransitOps</span>
        </div>

        {/* Main Content */}
        <div className="relative z-10 max-w-2xl mt-8 lg:mt-12 mb-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-sm font-semibold mb-6">
            <Activity className="w-4 h-4" />
            <span>Platform Update 2026.4 Available</span>
          </div>
          <h1 className="text-3xl lg:text-5xl font-extrabold text-white leading-tight font-display mb-4 lg:mb-6">
            Intelligent Fleet <br className="hidden lg:block"/> &amp; Operations Management
          </h1>
          <p className="text-base lg:text-lg text-slate-300 mb-8 lg:mb-10 leading-relaxed max-w-xl">
            Centralized platform for managing the complete lifecycle of transport operations. Automate dispatch, track maintenance, optimize routes, and reduce operational costs.
          </p>

          {/* Feature Grid - Hidden on Tablet to save vertical space, shown on Desktop */}
          <div className="hidden lg:grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <Map className="w-6 h-6 text-cyan-400 mb-3" />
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
              <ShieldCheck className="w-6 h-6 text-indigo-400 mb-3" />
              <h3 className="text-white font-semibold mb-1">Secure Operations</h3>
              <p className="text-sm text-slate-400">Role-based access with enterprise-grade security.</p>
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
            <div className="text-2xl lg:text-3xl font-bold text-cyan-400 font-display mb-1">98.5%</div>
            <div className="text-[10px] lg:text-xs font-semibold text-slate-400 uppercase tracking-wider">Fleet Availability</div>
          </div>
        </div>
      </div>

      {/* LOGIN FORM (100% on mobile/tablet, 40% on desktop) */}
      <div className="w-full lg:w-[40%] flex flex-col p-6 sm:p-12 lg:p-16 justify-center relative flex-1">
        
        {/* Back Button Top Left */}
        {onBack && (
          <button 
            onClick={onBack}
            className="absolute top-6 left-6 flex items-center gap-2 text-[var(--text-500)] hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
        )}

        {/* Theme Toggle Top Right */}
        <div className="absolute top-6 right-6 flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
          <button onClick={() => setTheme('light')} className={`p-1.5 rounded-md transition-colors ${theme === 'light' ? 'bg-white shadow text-cyan-600' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`} title="Light Theme">
            <Sun className="w-4 h-4" />
          </button>
          <button onClick={() => setTheme('system')} className={`p-1.5 rounded-md transition-colors ${theme === 'system' ? 'bg-white dark:bg-slate-600 shadow text-cyan-600 dark:text-cyan-400' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`} title="System Theme">
            <Monitor className="w-4 h-4" />
          </button>
          <button onClick={() => setTheme('dark')} className={`p-1.5 rounded-md transition-colors ${theme === 'dark' ? 'bg-slate-600 shadow text-cyan-400' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`} title="Dark Theme">
            <Moon className="w-4 h-4" />
          </button>
        </div>

        {/* Mobile Logo (hidden on desktop) */}
        <div className="md:hidden flex items-center gap-2 mb-10">
          <div className="p-1.5 bg-cyan-500 rounded-lg shadow-sm">
            <Truck className="w-5 h-5 text-black" />
          </div>
          <span className="text-xl font-bold font-display text-[var(--text-color)]">TransitOps</span>
        </div>

        <div className="max-w-md w-full mx-auto space-y-8">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-[var(--text-color)] font-display mb-2">
              Welcome back
            </h2>
            <p className="text-sm text-[var(--text-500)]">
              Sign in to your account to continue to the dashboard.
            </p>
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl p-4 flex items-start gap-3 text-red-600 dark:text-red-400 text-sm animate-in fade-in slide-in-from-top-2">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>{error}</div>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label htmlFor="email-address" className="block text-sm font-semibold text-[var(--text-700)] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--text-400)]">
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
                    className="block w-full pl-10 pr-3 py-2.5 rounded-xl text-sm transition-all bg-[var(--input-bg)] border-[var(--input-border)] text-[var(--input-text)] focus:ring-2 focus:ring-cyan-500/50"
                    placeholder="name@transitops.com"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-[var(--text-700)] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--text-400)]">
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
                    className="block w-full pl-10 pr-3 py-2.5 rounded-xl text-sm transition-all bg-[var(--input-bg)] border-[var(--input-border)] text-[var(--input-text)] focus:ring-2 focus:ring-cyan-500/50"
                    placeholder="••••••••"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-cyan-500 focus:ring-cyan-500 border-slate-300 rounded cursor-pointer"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-[var(--text-600)] cursor-pointer">
                  Remember me
                </label>
              </div>

              <div className="text-sm">
                <a href="#" className="font-semibold text-cyan-600 dark:text-cyan-400 hover:text-cyan-500">
                  Forgot password?
                </a>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="group relative w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-bold text-white dark:text-black bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-500 dark:hover:bg-cyan-400 transition-all shadow-lg shadow-cyan-500/30 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? 'Authenticating...' : 'Sign In'}
                {!loading && <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
              </button>
            </div>
          </form>

          {/* Quick Demo Access Options */}
          <div className="mt-8 pt-6 border-t border-slate-200 dark:border-white/10">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-500)] uppercase tracking-wider mb-4">
              <ShieldCheck className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
              <span>Select Demo Persona</span>
            </div>
            
            <div className="grid grid-cols-1 gap-2.5">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.role}
                  type="button"
                  onClick={() => handleDemoClick(account)}
                  className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 transition-all text-left group cursor-pointer"
                >
                  <div>
                    <div className="text-sm font-bold text-[var(--text-800)]">{account.name}</div>
                    <div className="text-xs text-[var(--text-500)] font-mono">{account.email}</div>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-bold border ${account.badgeColor} group-hover:scale-105 transition-transform`}>
                    {account.role}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-auto pt-8 text-center sm:text-left">
            <p className="text-xs text-[var(--text-400)] font-medium">
              &copy; {new Date().getFullYear()} TransitOps Inc. Version 2026.4.1
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

