import React, { useState, useEffect } from 'react';
import { 
  Truck, ShieldCheck, BarChart4, Users, Navigation, Wrench, Coins, Settings, 
  ChevronRight, CheckCircle2, Menu, X, Monitor, Sun, Moon, ArrowRight, PlayCircle
} from 'lucide-react';
import { useTheme } from './ThemeProvider';

interface LandingPageProps {
  onNavigateToLogin: () => void;
}

export default function LandingPage({ onNavigateToLogin }: LandingPageProps) {
  const { theme, setTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  const navLinks = [
    { name: 'Home', id: 'home' },
    { name: 'Features', id: 'features' },
    { name: 'About', id: 'about' },
    { name: 'Contact', id: 'contact' }
  ];

  const features = [
    { icon: Truck, title: 'Fleet Management', desc: 'Vehicle lifecycle management and utilization tracking.', color: 'text-cyan-500', bg: 'bg-cyan-500/10' },
    { icon: Users, title: 'Driver Management', desc: 'Driver profiles, assignments, and compliance tracking.', color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { icon: Navigation, title: 'Dispatch & Trips', desc: 'Create and monitor trips in real time securely.', color: 'text-amber-500', bg: 'bg-amber-500/10' },
    { icon: Wrench, title: 'Maintenance Tracking', desc: 'Preventive and corrective maintenance scheduling.', color: 'text-rose-500', bg: 'bg-rose-500/10' },
    { icon: Coins, title: 'Fuel Management', desc: 'Track fuel usage and optimize operational costs.', color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { icon: BarChart4, title: 'Analytics & Reports', desc: 'Interactive dashboards and operational insights.', color: 'text-blue-500', bg: 'bg-blue-500/10' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#05060b] text-slate-900 dark:text-slate-300 font-sans transition-colors selection:bg-cyan-500/30">
      
      {/* Navigation */}
      <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/80 dark:bg-[#080a0f]/80 backdrop-blur-md border-b border-slate-200 dark:border-white/10 py-3 shadow-sm' : 'bg-transparent py-5'}`}>
        <div className="container mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => scrollToSection('home')}>
            <div className="p-2 rounded-xl bg-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]">
              <Truck className="w-5 h-5" />
            </div>
            <span className="font-bold text-xl tracking-tight font-display text-slate-900 dark:text-white">
              Transit<span className="text-cyan-600 dark:text-cyan-400">Ops</span>
            </span>
          </div>

          <div className="hidden md:flex items-center gap-8">
            {navLinks.map(link => (
              <button key={link.name} onClick={() => scrollToSection(link.id)} className="text-sm font-semibold text-slate-600 hover:text-cyan-600 dark:text-slate-400 dark:hover:text-cyan-400 transition-colors">
                {link.name}
              </button>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-4">
            {/* Theme Toggle */}
            <div className="flex items-center bg-slate-100 dark:bg-white/5 rounded-full border border-slate-200 dark:border-white/10 p-0.5 transition-colors">
              <button onClick={() => setTheme('light')} className={`p-1.5 rounded-full transition-colors ${theme === 'light' ? 'bg-white shadow-sm text-cyan-600 dark:bg-cyan-500/20 dark:text-cyan-400' : 'text-slate-400 hover:text-slate-800'}`} title="Light">
                <Sun className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => setTheme('system')} className={`p-1.5 rounded-full transition-colors ${theme === 'system' ? 'bg-white shadow-sm text-cyan-600 dark:bg-cyan-500/20 dark:text-cyan-400' : 'text-slate-400 hover:text-slate-800'}`} title="System">
                <Monitor className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => setTheme('dark')} className={`p-1.5 rounded-full transition-colors ${theme === 'dark' ? 'bg-white shadow-sm text-cyan-600 dark:bg-cyan-500/20 dark:text-cyan-400' : 'text-slate-400 hover:text-slate-800'}`} title="Dark">
                <Moon className="w-3.5 h-3.5" />
              </button>
            </div>

            <button onClick={onNavigateToLogin} className="bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-500 dark:hover:bg-cyan-400 text-white dark:text-black text-sm font-bold py-2 px-6 rounded-full transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)] hover:shadow-[0_0_25px_rgba(6,182,212,0.5)] transform hover:-translate-y-0.5">
              Login
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button className="md:hidden p-2 text-slate-600 dark:text-slate-300" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-white dark:bg-[#05060b] pt-24 px-6">
          <div className="flex flex-col gap-6">
            {navLinks.map(link => (
              <button key={link.name} onClick={() => scrollToSection(link.id)} className="text-xl font-bold text-left text-slate-900 dark:text-white border-b border-slate-100 dark:border-white/5 pb-4">
                {link.name}
              </button>
            ))}
            <button onClick={onNavigateToLogin} className="mt-4 bg-cyan-600 dark:bg-cyan-500 text-white dark:text-black text-lg font-bold py-3 px-6 rounded-xl text-center shadow-lg">
              Login to Dashboard
            </button>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section id="home" className="pt-32 pb-20 md:pt-48 md:pb-32 px-6 relative overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-5xl h-[500px] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-500/20 via-transparent to-transparent -z-10 blur-3xl opacity-50 dark:opacity-100" />
        
        <div className="container mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 text-xs font-bold uppercase tracking-wider mb-6 border border-cyan-200 dark:border-cyan-500/20">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
                </span>
                Smart Transport Operations Platform
              </div>
              <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 dark:text-white leading-[1.1] mb-6 font-display tracking-tight">
                Digitize Your Entire Fleet Operations with <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-blue-500">One Intelligent Platform</span>
              </h1>
              <p className="text-lg text-slate-600 dark:text-slate-400 mb-8 leading-relaxed max-w-xl">
                Manage vehicles, drivers, dispatch, maintenance, fuel, expenses, compliance, and analytics from a single centralized dashboard.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button onClick={onNavigateToLogin} className="bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-500 dark:hover:bg-cyan-400 text-white dark:text-black text-base font-bold py-3.5 px-8 rounded-xl transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)] transform hover:-translate-y-0.5 flex items-center justify-center gap-2">
                  Get Started <ArrowRight className="w-5 h-5" />
                </button>
                <button onClick={() => scrollToSection('features')} className="bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 text-slate-700 dark:text-white border border-slate-200 dark:border-white/10 text-base font-bold py-3.5 px-8 rounded-xl transition-all flex items-center justify-center gap-2 group">
                  <PlayCircle className="w-5 h-5 text-slate-400 group-hover:text-cyan-500 transition-colors" />
                  Learn More
                </button>
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/20 to-blue-500/20 blur-3xl rounded-full transform rotate-12 scale-110 -z-10" />
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-4 transform perspective-1000 rotateY-[-5deg] rotateX-[5deg] hover:rotateY-0 hover:rotateX-0 transition-transform duration-700">
                <div className="flex items-center gap-2 mb-4 px-2">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-amber-500" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 bg-slate-100 dark:bg-black/20 rounded-xl p-4 border border-slate-200 dark:border-white/5">
                    <div className="flex justify-between items-center mb-4">
                      <div className="h-4 w-24 bg-slate-200 dark:bg-white/10 rounded animate-pulse" />
                      <div className="h-4 w-12 bg-cyan-100 dark:bg-cyan-500/20 rounded animate-pulse" />
                    </div>
                    <div className="h-24 bg-gradient-to-t from-cyan-500/20 to-transparent rounded-lg border-b-2 border-cyan-500" />
                  </div>
                  <div className="bg-slate-100 dark:bg-black/20 rounded-xl p-4 border border-slate-200 dark:border-white/5 h-24 flex items-center justify-center">
                    <div className="h-12 w-12 rounded-full border-4 border-cyan-500/30 border-t-cyan-500 animate-spin" />
                  </div>
                  <div className="bg-slate-100 dark:bg-black/20 rounded-xl p-4 border border-slate-200 dark:border-white/5">
                    <div className="space-y-2">
                      <div className="h-2 w-full bg-slate-200 dark:bg-white/10 rounded" />
                      <div className="h-2 w-3/4 bg-slate-200 dark:bg-white/10 rounded" />
                      <div className="h-2 w-5/6 bg-slate-200 dark:bg-white/10 rounded" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Section */}
      <section className="py-12 border-y border-slate-200 dark:border-white/5 bg-white dark:bg-black/20 relative z-10">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-slate-200 dark:divide-white/5">
            <div>
              <div className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white mb-1 font-display">500+</div>
              <div className="text-sm font-semibold text-slate-500 dark:text-slate-400">Vehicles Managed</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white mb-1 font-display">2,000+</div>
              <div className="text-sm font-semibold text-slate-500 dark:text-slate-400">Trips Completed</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white mb-1 font-display">98%</div>
              <div className="text-sm font-semibold text-slate-500 dark:text-slate-400">Fleet Availability</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white mb-1 font-display">24/7</div>
              <div className="text-sm font-semibold text-slate-500 dark:text-slate-400">Operational Monitoring</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-6">
        <div className="container mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white mb-4 font-display">Complete Control Over Your Operations</h2>
            <p className="text-slate-600 dark:text-slate-400">Everything you need to run a modern, efficient, and profitable transport business in one integrated suite.</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => (
              <div key={idx} className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 p-6 rounded-2xl hover:border-cyan-500/30 transition-all hover:-translate-y-1 hover:shadow-xl dark:hover:shadow-cyan-900/10 group">
                <div className={`w-12 h-12 rounded-xl ${feature.bg} ${feature.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{feature.title}</h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="about" className="py-24 px-6 bg-slate-100 dark:bg-slate-900/30 border-y border-slate-200 dark:border-white/5">
        <div className="container mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white mb-4 font-display">About</h2>
            <p className="text-slate-600 dark:text-slate-400">A seamless workflow designed for logistics professionals.</p>
          </div>

          <div className="grid md:grid-cols-4 gap-8 relative">
            <div className="hidden md:block absolute top-8 left-[10%] right-[10%] h-0.5 bg-slate-300 dark:bg-slate-700/50 -z-10" />
            
            {[
              { step: 1, title: 'Register Assets', desc: 'Add vehicles and driver profiles.' },
              { step: 2, title: 'Assign Drivers', desc: 'Match drivers to available vehicles.' },
              { step: 3, title: 'Dispatch Trips', desc: 'Create and monitor trips in real-time.' },
              { step: 4, title: 'Analyze', desc: 'Review performance and optimize.' }
            ].map((s) => (
              <div key={s.step} className="relative flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-full bg-cyan-600 dark:bg-cyan-500 text-white font-bold text-xl flex items-center justify-center mb-6 shadow-lg shadow-cyan-500/20 ring-8 ring-slate-100 dark:ring-[#05060b]">
                  {s.step}
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{s.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section id="why-us" className="py-24 px-6">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white mb-6 font-display">Why Choose TransitOps?</h2>
              <p className="text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">
                Built for modern enterprises, TransitOps eliminates data silos and brings all your logistics operations into a single, secure source of truth.
              </p>
              
              <div className="space-y-4">
                {[
                  'Centralized Operations',
                  'Reduced Operational Costs',
                  'Improved Fleet Utilization',
                  'Automated Maintenance Scheduling',
                  'Better Compliance Management',
                  'Real-Time Operational Visibility',
                  'Secure Role-Based Access',
                  'Scalable Architecture'
                ].map((benefit, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-cyan-500 shrink-0" />
                    <span className="text-slate-700 dark:text-slate-300 font-medium">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/10 to-transparent blur-3xl rounded-full" />
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-white/5 p-8 relative shadow-2xl">
                <ShieldCheck className="w-16 h-16 text-cyan-500 mb-6" />
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Enterprise-Grade Security</h3>
                <p className="text-slate-600 dark:text-slate-400 mb-6">
                  With granular Role-Based Access Control (RBAC), ensure your Fleet Managers, Dispatchers, and Financial Analysts only see what they need to.
                </p>
                <div className="p-4 bg-slate-50 dark:bg-black/20 rounded-xl border border-slate-200 dark:border-white/5">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-2 h-2 rounded-full bg-cyan-500" />
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Admin</span>
                  </div>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Fleet Manager</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-amber-500" />
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Dispatcher</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section id="contact" className="py-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-cyan-600 dark:bg-cyan-950 -z-20" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 dark:opacity-20 mix-blend-overlay -z-10" />
        
        <div className="container mx-auto text-center">
          <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-6 font-display max-w-3xl mx-auto leading-tight">
            Ready to Transform Your Transport Operations?
          </h2>
          <p className="text-cyan-100 mb-10 text-lg max-w-2xl mx-auto">
            Join leading logistics companies and digitize your fleet management today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button onClick={onNavigateToLogin} className="bg-white text-cyan-700 hover:bg-slate-50 text-base font-bold py-4 px-10 rounded-xl transition-all shadow-xl hover:shadow-2xl transform hover:-translate-y-1">
              Login to Dashboard
            </button>
            <button className="bg-cyan-700/50 hover:bg-cyan-700 text-white border border-cyan-400/30 text-base font-bold py-4 px-10 rounded-xl transition-all">
              Contact Sales
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white dark:bg-[#080a0f] border-t border-slate-200 dark:border-white/5 pt-16 pb-8 px-6">
        <div className="container mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <Truck className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
                <span className="font-bold text-xl tracking-tight font-display text-slate-900 dark:text-white">TransitOps</span>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Enterprise Logistics Management Systems. Digitize and optimize your fleet today.
              </p>
            </div>
            
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
                <li><button onClick={() => scrollToSection('features')} className="hover:text-cyan-500 transition-colors">Features</button></li>
                <li><button onClick={() => scrollToSection('about')} className="hover:text-cyan-500 transition-colors">About</button></li>
                <li><button className="hover:text-cyan-500 transition-colors">Pricing</button></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 dark:text-white mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
                <li><button onClick={() => scrollToSection('contact')} className="hover:text-cyan-500 transition-colors">About</button></li>
                <li><button onClick={() => scrollToSection('contact')} className="hover:text-cyan-500 transition-colors">Contact</button></li>
                <li><button className="hover:text-cyan-500 transition-colors">Support</button></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 dark:text-white mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
                <li><button className="hover:text-cyan-500 transition-colors">Privacy Policy</button></li>
                <li><button className="hover:text-cyan-500 transition-colors">Terms of Service</button></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-200 dark:border-white/5 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <p>© 2026 TransitOps. All rights reserved.</p>
            <p>Version 1.0.4</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
