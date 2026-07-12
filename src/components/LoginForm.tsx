import React, { useState } from 'react';
import { Truck, ShieldCheck, Mail, Lock, AlertCircle } from 'lucide-react';
import { User, UserRole } from '../types';

interface LoginFormProps {
  onLogin: (user: User) => void;
}

export default function LoginForm({ onLogin }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Demo Accounts for Quick Login
  const DEMO_ACCOUNTS = [
    {
      email: 'admin@transitops.com',
      password: 'admin123',
      name: 'Alexander Pierce',
      role: 'Admin' as UserRole,
      badgeColor: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    },
    {
      email: 'dispatch@transitops.com',
      password: 'dispatch123',
      name: 'Sarah Jenkins',
      role: 'Dispatcher' as UserRole,
      badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    },
    {
      email: 'operator@transitops.com',
      password: 'operator123',
      name: 'John Miller',
      role: 'Operator' as UserRole,
      badgeColor: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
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
    <div className="min-h-screen flex items-center justify-center bg-[#05060b] px-4 py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,_rgba(6,182,212,0.15),transparent_65%)] pointer-events-none" />
      
      <div className="max-w-md w-full space-y-8 bg-white/5 backdrop-blur-xl p-8 rounded-2xl border border-white/10 shadow-2xl relative overflow-hidden z-10 text-slate-300">
        
        {/* Top Accent Bar with cyan pulse */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 shadow-[0_0_15px_rgba(6,182,212,0.5)]" />

        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-cyan-500/10 text-cyan-400 mb-4 shadow-[0_0_15px_rgba(6,182,212,0.15)] border border-cyan-500/20">
            <Truck className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-white font-display">
            TransitOps
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Enterprise Fleet &amp; Operations Management
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-start gap-3 text-red-400 text-sm animate-pulse">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>{error}</div>
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="email-address" className="block text-sm font-medium text-slate-300 mb-1">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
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
                  className="block w-full pl-10 pr-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 text-sm transition-all"
                  placeholder="name@transitops.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-1">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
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
                  className="block w-full pl-10 pr-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 text-sm transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-semibold rounded-xl text-black bg-cyan-500 hover:bg-cyan-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 transition-colors cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.3)] disabled:bg-cyan-700 disabled:cursor-not-allowed"
            >
              {loading ? 'Authenticating...' : 'Sign In to Dashboard'}
            </button>
          </div>
        </form>

        {/* Quick Demo Access Options */}
        <div className="mt-8 pt-6 border-t border-white/5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <span>Select Demo Persona for Quick Access</span>
          </div>
          
          <div className="grid grid-cols-1 gap-2.5">
            {DEMO_ACCOUNTS.map((account) => (
              <button
                key={account.role}
                type="button"
                onClick={() => handleDemoClick(account)}
                className="flex items-center justify-between p-3 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 hover:border-cyan-500/30 transition-all text-left group cursor-pointer"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-200">{account.name}</div>
                  <div className="text-xs text-slate-400 font-mono">{account.email}</div>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${account.badgeColor} group-hover:scale-105 transition-transform`}>
                  {account.role}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="text-center text-xs text-slate-500 mt-6">
          System is secured by standard 256-bit encryption. All logins are logged.
        </div>
      </div>
    </div>
  );
}
