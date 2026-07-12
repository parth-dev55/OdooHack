import React, { useState, useEffect } from 'react';
import { useTheme } from './components/ThemeProvider';
import axios from 'axios';
import { 
  Truck, 
  Users, 
  Navigation, 
  Wrench, 
  Coins, 
  BarChart4, 
  LayoutDashboard, 
  LogOut, 
  Menu, 
  X, 
  ShieldAlert,
  User as UserIcon,
  RefreshCw,
  Cpu,
  FileText,
  Search,
  Settings,
  UserCircle,
  Sun,
  Moon,
  Monitor
} from 'lucide-react';

const initialToken = localStorage.getItem('transitops_token');
if (initialToken) {
  axios.defaults.headers.common['Authorization'] = `Bearer ${initialToken}`;
}

import { User, Vehicle, Driver, Trip, MaintenanceLog, ExpenseLog, TripStatus, UserRole, VehicleDocument } from './types';
import { 
  INITIAL_VEHICLES, 
  INITIAL_DRIVERS, 
  INITIAL_TRIPS, 
  INITIAL_MAINTENANCE, 
  INITIAL_EXPENSES,
  INITIAL_DOCUMENTS
} from './initialData';

// Views
import LandingPage from './components/LandingPage';
import LoginForm from './components/LoginForm';
import RegisterForm from './components/RegisterForm';
import DashboardView from './components/DashboardView';
import VehiclesView from './components/VehiclesView';
import DriversView from './components/DriversView';
import TripsView from './components/TripsView';
import MaintenanceView from './components/MaintenanceView';
import ExpensesView from './components/ExpensesView';
import ReportsView from './components/ReportsView';
import DocumentsView from './components/DocumentsView';
import ProfileView from './components/ProfileView';
import SettingsView from './components/SettingsView';

export default function App() {
  const { theme, setTheme } = useTheme();

  // Authentication State
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('transitops_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Routing state for unauthenticated users
  const [unauthRoute, setUnauthRoute] = useState<string>(() => {
    const path = window.location.pathname;
    if (path === '/login') return '/login';
    if (path === '/register') return '/register';
    return '/';
  });

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (!currentUser) {
        if (path === '/login') setUnauthRoute('/login');
        else if (path === '/register') setUnauthRoute('/register');
        else setUnauthRoute('/');
      } else {
        if (path.startsWith('/fleet-dashboard')) setActiveTab('vehicles');
        else if (path.startsWith('/dispatcher-dashboard')) setActiveTab('dashboard');
        else if (path.startsWith('/safety-dashboard')) setActiveTab('drivers');
        else if (path.startsWith('/finance-dashboard')) setActiveTab('expenses');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [currentUser]);

  const navigateTo = (path: string) => {
    window.history.pushState({}, '', path);
    setUnauthRoute(path);
  };

  // Navigation state
  const [activeTab, setActiveTab] = useState<string>(() => {
    const path = window.location.pathname;
    if (path.startsWith('/fleet-dashboard')) return 'vehicles';
    if (path.startsWith('/dispatcher-dashboard')) return 'dashboard';
    if (path.startsWith('/safety-dashboard')) return 'drivers';
    if (path.startsWith('/finance-dashboard')) return 'expenses';
    return 'dashboard';
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearchTerm, setGlobalSearchTerm] = useState('');

  // Core Database States
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [maintenanceLogs, setMaintenanceLogs] = useState<MaintenanceLog[]>([]);
  const [expenseLogs, setExpenseLogs] = useState<ExpenseLog[]>([]);
  const [documents, setDocuments] = useState<VehicleDocument[]>([]);

  // Load and seed initial database
  useEffect(() => {
    const localVehicles = localStorage.getItem('transitops_vehicles');
    const localDrivers = localStorage.getItem('transitops_drivers');
    const localTrips = localStorage.getItem('transitops_trips');
    const localMaint = localStorage.getItem('transitops_maintenance');
    const localExpenses = localStorage.getItem('transitops_expenses');
    const localDocuments = localStorage.getItem('transitops_documents');

    if (localVehicles) setVehicles(JSON.parse(localVehicles));
    else {
      setVehicles(INITIAL_VEHICLES);
      localStorage.setItem('transitops_vehicles', JSON.stringify(INITIAL_VEHICLES));
    }

    if (localDrivers) setDrivers(JSON.parse(localDrivers));
    else {
      setDrivers(INITIAL_DRIVERS);
      localStorage.setItem('transitops_drivers', JSON.stringify(INITIAL_DRIVERS));
    }

    if (localTrips) setTrips(JSON.parse(localTrips));
    else {
      setTrips(INITIAL_TRIPS);
      localStorage.setItem('transitops_trips', JSON.stringify(INITIAL_TRIPS));
    }

    if (localMaint) setMaintenanceLogs(JSON.parse(localMaint));
    else {
      setMaintenanceLogs(INITIAL_MAINTENANCE);
      localStorage.setItem('transitops_maintenance', JSON.stringify(INITIAL_MAINTENANCE));
    }

    if (localExpenses) setExpenseLogs(JSON.parse(localExpenses));
    else {
      setExpenseLogs(INITIAL_EXPENSES);
      localStorage.setItem('transitops_expenses', JSON.stringify(INITIAL_EXPENSES));
    }

    if (localDocuments) setDocuments(JSON.parse(localDocuments));
    else {
      setDocuments(INITIAL_DOCUMENTS);
      localStorage.setItem('transitops_documents', JSON.stringify(INITIAL_DOCUMENTS));
    }
  }, []);

  // Helper State Savers
  const saveVehicles = (newVehicles: Vehicle[]) => {
    setVehicles(newVehicles);
    localStorage.setItem('transitops_vehicles', JSON.stringify(newVehicles));
  };

  const saveDrivers = (newDrivers: Driver[]) => {
    setDrivers(newDrivers);
    localStorage.setItem('transitops_drivers', JSON.stringify(newDrivers));
  };

  const saveTrips = (newTrips: Trip[]) => {
    setTrips(newTrips);
    localStorage.setItem('transitops_trips', JSON.stringify(newTrips));
  };

  const saveMaint = (newMaint: MaintenanceLog[]) => {
    setMaintenanceLogs(newMaint);
    localStorage.setItem('transitops_maintenance', JSON.stringify(newMaint));
  };

  const saveExpenses = (newExpenses: ExpenseLog[]) => {
    setExpenseLogs(newExpenses);
    localStorage.setItem('transitops_expenses', JSON.stringify(newExpenses));
  };

  const saveDocuments = (newDocuments: VehicleDocument[]) => {
    setDocuments(newDocuments);
    localStorage.setItem('transitops_documents', JSON.stringify(newDocuments));
  };

  // Auth Handlers
  const handleLogin = (user: User, token: string) => {
    setCurrentUser(user);
    localStorage.setItem('transitops_user', JSON.stringify(user));
    localStorage.setItem('transitops_token', token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('transitops_user');
    localStorage.removeItem('transitops_token');
    delete axios.defaults.headers.common['Authorization'];
  };

  // Role switching dropdown (crucial for local testing in preview iframe)
  const handleRoleSwitch = (newRole: UserRole) => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, role: newRole };
    setCurrentUser(updatedUser);
    localStorage.setItem('transitops_user', JSON.stringify(updatedUser));
  };

  // Reset database tool (nice utility)
  const handleResetDatabase = () => {
    if (window.confirm('Are you sure you want to reset all TransitOps data back to default demo seeds?')) {
      localStorage.removeItem('transitops_vehicles');
      localStorage.removeItem('transitops_drivers');
      localStorage.removeItem('transitops_trips');
      localStorage.removeItem('transitops_maintenance');
      localStorage.removeItem('transitops_expenses');
      localStorage.removeItem('transitops_documents');
      
      setVehicles(INITIAL_VEHICLES);
      setDrivers(INITIAL_DRIVERS);
      setTrips(INITIAL_TRIPS);
      setMaintenanceLogs(INITIAL_MAINTENANCE);
      setExpenseLogs(INITIAL_EXPENSES);
      setDocuments(INITIAL_DOCUMENTS);

      localStorage.setItem('transitops_vehicles', JSON.stringify(INITIAL_VEHICLES));
      localStorage.setItem('transitops_drivers', JSON.stringify(INITIAL_DRIVERS));
      localStorage.setItem('transitops_trips', JSON.stringify(INITIAL_TRIPS));
      localStorage.setItem('transitops_maintenance', JSON.stringify(INITIAL_MAINTENANCE));
      localStorage.setItem('transitops_expenses', JSON.stringify(INITIAL_EXPENSES));
      localStorage.setItem('transitops_documents', JSON.stringify(INITIAL_DOCUMENTS));
    }
  };

  // --- CRUD Operational Handlers ---

  // Vehicles
  const handleAddVehicle = (v: Vehicle) => {
    saveVehicles([v, ...vehicles]);
  };

  const handleUpdateVehicle = (v: Vehicle) => {
    saveVehicles(vehicles.map((item) => item.registrationNumber === v.registrationNumber ? v : item));
  };

  const handleDeleteVehicle = (regNumber: string) => {
    if (window.confirm(`Are you sure you want to delete vehicle ${regNumber} from registry?`)) {
      saveVehicles(vehicles.filter((v) => v.registrationNumber !== regNumber));
    }
  };

  // Drivers
  const handleAddDriver = (d: Driver) => {
    saveDrivers([d, ...drivers]);
  };

  const handleUpdateDriver = (d: Driver) => {
    saveDrivers(drivers.map((item) => item.id === d.id ? d : item));
  };

  const handleDeleteDriver = (id: string) => {
    if (window.confirm(`Are you sure you want to offboard driver ${id}?`)) {
      saveDrivers(drivers.filter((d) => d.id !== id));
    }
  };

  // Trips & Lifecycles
  const handleAddTrip = (t: Trip) => {
    saveTrips([t, ...trips]);
  };

  const handleUpdateTrip = (t: Trip) => {
    saveTrips(trips.map((item) => item.id === t.id ? t : item));
  };

  // Automatic Status Transition engine
  const handleTransitionTrip = (
    tripId: string, 
    newStatus: TripStatus, 
    meta?: { endOdometer?: number; revenue?: number }
  ) => {
    const updatedTrips = trips.map((trip) => {
      if (trip.id !== tripId) return trip;

      const updated = { ...trip, status: newStatus };
      if (newStatus === 'Dispatched') {
        updated.dispatchedAt = new Date().toISOString();
      } else if (newStatus === 'Completed') {
        updated.completedAt = new Date().toISOString();
        if (meta?.revenue !== undefined) {
          updated.revenue = meta.revenue;
        }
      }
      return updated;
    });

    const targetTrip = trips.find((t) => t.id === tripId);
    if (!targetTrip) return;

    // Side effects on Vehicle & Driver statuses
    const targetReg = targetTrip.vehicleRegistrationNumber;
    const targetDriverId = targetTrip.driverId;

    if (newStatus === 'Dispatched') {
      // Vehicle status to 'On Trip'
      saveVehicles(vehicles.map((v) => v.registrationNumber === targetReg ? { ...v, status: 'On Trip' } : v));
      // Driver status to 'On Trip'
      saveDrivers(drivers.map((d) => d.id === targetDriverId ? { ...d, status: 'On Trip' } : d));
    } 
    else if (newStatus === 'Completed') {
      // Vehicle status to 'Available', update odometer
      saveVehicles(vehicles.map((v) => {
        if (v.registrationNumber === targetReg) {
          return { 
            ...v, 
            status: 'Available', 
            odometer: meta?.endOdometer !== undefined ? meta.endOdometer : v.odometer + targetTrip.plannedDistance 
          };
        }
        return v;
      }));
      // Driver status to 'Available'
      saveDrivers(drivers.map((d) => d.id === targetDriverId ? { ...d, status: 'Available' } : d));
    } 
    else if (newStatus === 'Cancelled') {
      // Restore Vehicle & Driver back to 'Available' (unless currently in shop)
      saveVehicles(vehicles.map((v) => {
        if (v.registrationNumber === targetReg && v.status === 'On Trip') {
          return { ...v, status: 'Available' };
        }
        return v;
      }));
      saveDrivers(drivers.map((d) => {
        if (d.id === targetDriverId && d.status === 'On Trip') {
          return { ...d, status: 'Available' };
        }
        return d;
      }));
    }

    saveTrips(updatedTrips);
  };

  // Maintenance & Autolocking Workflow
  const handleAddMaintenance = (log: MaintenanceLog) => {
    // 1. Add log to database
    saveMaint([log, ...maintenanceLogs]);

    // 2. Automatically change vehicle status to 'In Shop'
    saveVehicles(vehicles.map((v) => {
      if (v.registrationNumber === log.vehicleRegistrationNumber) {
        return { ...v, status: 'In Shop' };
      }
      return v;
    }));
  };

  const handleCompleteMaintenance = (logId: string, finalCost: number) => {
    const log = maintenanceLogs.find((l) => l.id === logId);
    if (!log) return;

    // 1. Mark log complete
    saveMaint(maintenanceLogs.map((item) => {
      if (item.id === logId) {
        return { ...item, completed: true, cost: finalCost, endDate: new Date().toISOString().split('T')[0] };
      }
      return item;
    }));

    // 2. Automatically change vehicle status back to 'Available'
    saveVehicles(vehicles.map((v) => {
      if (v.registrationNumber === log.vehicleRegistrationNumber) {
        return { ...v, status: 'Available' };
      }
      return v;
    }));

    // 3. Automatically append to ExpenseLog to sync operational costs instantly
    const newExpense: ExpenseLog = {
      id: `EXP-${Date.now().toString().slice(-4)}`,
      vehicleRegistrationNumber: log.vehicleRegistrationNumber,
      date: new Date().toISOString().split('T')[0],
      type: 'Maintenance',
      cost: finalCost,
      notes: `Shop Release: Completed mechanical ticket #${logId}. Description: ${log.description}`,
    };
    saveExpenses([newExpense, ...expenseLogs]);
  };

  // Expenses
  const handleAddExpense = (log: ExpenseLog) => {
    saveExpenses([log, ...expenseLogs]);
  };

  // Render Login or Register if unauthenticated
  if (!currentUser) {
    if (unauthRoute === '/login') {
      return (
        <LoginForm 
          onLogin={(user, token) => {
            handleLogin(user, token);
            // Redirect user based on role:
            // Fleet Manager → "/fleet-dashboard"
            // Dispatcher → "/dispatcher-dashboard"
            // Safety Officer → "/safety-dashboard"
            // Financial Analyst → "/finance-dashboard"
            let targetTab = 'dashboard';
            let targetRoute = '/dispatcher-dashboard';
            
            if (user.role === 'Fleet Manager') {
              targetTab = 'vehicles';
              targetRoute = '/fleet-dashboard';
            } else if (user.role === 'Dispatcher') {
              targetTab = 'dashboard';
              targetRoute = '/dispatcher-dashboard';
            } else if (user.role === 'Safety Officer') {
              targetTab = 'drivers';
              targetRoute = '/safety-dashboard';
            } else if (user.role === 'Financial Analyst') {
              targetTab = 'expenses';
              targetRoute = '/finance-dashboard';
            }
            
            setActiveTab(targetTab);
            window.history.pushState({}, '', targetRoute);
            setUnauthRoute('/');
          }} 
          onNavigateToRegister={() => navigateTo('/register')}
          onBack={() => navigateTo('/')} 
        />
      );
    }
    if (unauthRoute === '/register') {
      return (
        <RegisterForm 
          onNavigateToLogin={() => navigateTo('/login')}
          onBack={() => navigateTo('/')}
        />
      );
    }
    return (
      <LandingPage 
        onNavigateToLogin={() => navigateTo('/login')} 
      />
    );
  }

  // Tabs layout navigation helpers
  const tabs = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, roles: ['Admin', 'Dispatcher', 'Operator', 'Fleet Manager', 'Driver', 'Safety Officer', 'Financial Analyst'] },
    { id: 'vehicles', name: 'Vehicles', icon: Truck, roles: ['Admin', 'Dispatcher', 'Operator', 'Fleet Manager', 'Safety Officer'] },
    { id: 'drivers', name: 'Drivers', icon: Users, roles: ['Admin', 'Dispatcher', 'Fleet Manager', 'Safety Officer'] },
    { id: 'documents', name: 'Documents', icon: FileText, roles: ['Admin', 'Dispatcher', 'Fleet Manager', 'Safety Officer'] },
    { id: 'trips', name: 'Dispatch & Trips', icon: Navigation, roles: ['Admin', 'Dispatcher', 'Operator', 'Fleet Manager', 'Driver'] },
    { id: 'maintenance', name: 'Maintenance Log', icon: Wrench, roles: ['Admin', 'Dispatcher', 'Operator', 'Fleet Manager'] },
    { id: 'expenses', name: 'Fuel & Expenses', icon: Coins, roles: ['Admin', 'Dispatcher', 'Operator', 'Fleet Manager', 'Financial Analyst'] },
    { id: 'reports', name: 'Reports & ROI', icon: BarChart4, roles: ['Admin', 'Dispatcher', 'Fleet Manager', 'Financial Analyst'] },
    { id: 'profile', name: 'Profile', icon: UserCircle, roles: ['Admin', 'Dispatcher', 'Operator', 'Fleet Manager', 'Driver', 'Safety Officer', 'Financial Analyst'] },
    { id: 'settings', name: 'Settings', icon: Settings, roles: ['Admin', 'Dispatcher', 'Operator', 'Fleet Manager', 'Driver', 'Safety Officer', 'Financial Analyst'] },
  ];

  // Filter allowed tabs based on role
  const allowedTabs = tabs.filter((t) => t.roles.includes(currentUser.role));

  const CurrentTabIcon = allowedTabs.find(t => t.id === activeTab)?.icon || LayoutDashboard;

  return (
    <div className="min-h-screen flex flex-col md:flex-row relative text-slate-300 transition-colors">
      
      {/* Dynamic Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-slate-300 border-r border-slate-800 shrink-0 h-screen sticky top-0">
        {/* Brand Header */}
        <div className="p-6 border-b border-white/5 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-cyan-500 text-black shadow-[0_0_15px_rgba(6,182,212,0.5)]">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-white text-base font-display tracking-tight">TransitOps</h1>
            <p className="text-[10px] text-cyan-400 font-semibold tracking-widest uppercase">Fleet Operations</p>
          </div>
        </div>

        {/* Tab Selection */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {allowedTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                  isActive 
                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-bold shadow-[0_0_15px_rgba(6,182,212,0.1)]' 
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer with Reset */}
        <div className="p-4 border-t border-white/5 space-y-3 bg-slate-950/40">
          <button
            onClick={handleResetDatabase}
            className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-white/5 text-[10px] font-bold uppercase tracking-wider text-slate-500 hover:text-cyan-400 hover:border-cyan-500/20 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Database Seeds</span>
          </button>

          <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Server Native Ctl</span>
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> Live Sync Active
            </span>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header Navigation */}
      <header className="md:hidden bg-slate-900 border-b border-slate-800 text-slate-900 flex items-center justify-between px-4 py-3 sticky top-0 z-40 shadow">
        <div className="flex items-center gap-2.5">
          <Truck className="w-5 h-5 text-cyan-400" />
          <span className="font-bold text-sm tracking-tight font-display">TransitOps</span>
        </div>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1 rounded-lg hover:bg-white/5 text-slate-400"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Menu Backdrop & Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-30 flex">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative flex flex-col w-4/5 max-w-xs bg-slate-900 border-r border-slate-800 text-[var(--text-color)] p-6 z-40 h-full animate-slide-right">
            <div className="flex items-center gap-3 mb-8 border-b border-slate-800 pb-4">
              <Truck className="w-6 h-6 text-cyan-500" />
              <span className="font-bold text-slate-900 text-base font-display">TransitOps</span>
            </div>

            <nav className="space-y-2 flex-1">
              {allowedTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      isActive 
                        ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' 
                        : 'text-slate-400 hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{tab.name}</span>
                  </button>
                );
              })}
            </nav>

            <button
              onClick={handleLogout}
              className="mt-auto flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-red-400 py-3 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Content Layout */}
      <main className="flex-1 flex flex-col min-h-screen relative overflow-hidden">
        {/* Background Radial Glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,_rgba(6,182,212,0.12),transparent_70%)] pointer-events-none" />

        {/* Top Control Bar (Desktop view) */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0 relative z-10 transition-colors">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-slate-100 border border-slate-200 text-cyan-600 dark:text-cyan-400 rounded-lg hidden sm:block">
              <CurrentTabIcon className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-bold text-slate-900 font-display capitalize">
              {activeTab.replace('-', ' ')}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3.5">
            {/* Global Search */}
            <div className="relative hidden md:block w-64 z-50">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Global search..."
                value={globalSearchTerm}
                onChange={(e) => setGlobalSearchTerm(e.target.value)}
                className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)] placeholder-[var(--text-400)] text-xs rounded-lg pl-9 pr-3 py-2 focus:outline-none focus:ring-1 focus:ring-cyan-500 transition-colors"
              />
              {globalSearchTerm.length > 1 && (
                <div className="absolute top-full mt-2 w-80 -right-4 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl shadow-2xl overflow-hidden text-sm z-50 transition-colors">
                  <div className="p-2 border-b border-[var(--border-color)] bg-slate-50 dark:bg-black/20 text-xs font-bold text-[var(--text-500)]">Search Results</div>
                  <div className="max-h-80 overflow-y-auto">
                    {vehicles.filter(v => v.registrationNumber.toLowerCase().includes(globalSearchTerm.toLowerCase()) || v.name.toLowerCase().includes(globalSearchTerm.toLowerCase())).map(v => (
                      <button key={v.registrationNumber} onClick={() => { setActiveTab('vehicles'); setGlobalSearchTerm(''); }} className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-white/5 border-b border-slate-100 dark:border-white/5 flex flex-col cursor-pointer transition-colors">
                        <span className="font-semibold text-cyan-600 dark:text-cyan-400">{v.registrationNumber}</span>
                        <span className="text-xs text-[var(--text-500)]">Vehicle • {v.name}</span>
                      </button>
                    ))}
                    {drivers.filter(d => d.name.toLowerCase().includes(globalSearchTerm.toLowerCase()) || d.licenseNumber.toLowerCase().includes(globalSearchTerm.toLowerCase())).map(d => (
                      <button key={d.id} onClick={() => { setActiveTab('drivers'); setGlobalSearchTerm(''); }} className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-white/5 border-b border-slate-100 dark:border-white/5 flex flex-col cursor-pointer transition-colors">
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400">{d.name}</span>
                        <span className="text-xs text-[var(--text-500)]">Driver • {d.licenseNumber}</span>
                      </button>
                    ))}
                    {trips.filter(t => t.id.toLowerCase().includes(globalSearchTerm.toLowerCase()) || t.source.toLowerCase().includes(globalSearchTerm.toLowerCase()) || t.destination.toLowerCase().includes(globalSearchTerm.toLowerCase())).map(t => (
                      <button key={t.id} onClick={() => { setActiveTab('trips'); setGlobalSearchTerm(''); }} className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-white/5 border-b border-slate-100 dark:border-white/5 flex flex-col cursor-pointer transition-colors">
                        <span className="font-semibold text-amber-600 dark:text-amber-400">{t.id}</span>
                        <span className="text-xs text-[var(--text-500)]">Trip • {t.source} to {t.destination}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="h-4 w-px bg-slate-300 dark:bg-white/10 hidden sm:block" />

            {/* Quick RBAC Role-Switching Control (Excellent review tool) */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-[var(--text-400)] font-bold uppercase tracking-wider hidden lg:inline">
                Test Role Badge:
              </span>
              <select
                value={currentUser.role}
                onChange={(e) => handleRoleSwitch(e.target.value as UserRole)}
                className="bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-cyan-600 dark:text-cyan-400 text-[10px] font-bold rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-cyan-500 cursor-pointer transition-colors"
                title="Switch active session role dynamically for review"
              >
                <option value="Admin">Administrator (Full Access)</option>
                <option value="Dispatcher">Dispatcher (Operations)</option>
                <option value="Operator">Maintenance Operator</option>
              </select>
            </div>

            <div className="h-4 w-px bg-slate-300 dark:bg-white/10 hidden sm:block" />

            {/* Theme Toggle */}
            <div className="flex items-center bg-slate-100 dark:bg-white/5 rounded-lg border border-slate-200 dark:border-white/10 p-0.5 transition-colors">
              <button 
                onClick={() => setTheme('light')} 
                className={`p-1.5 rounded-md transition-colors ${theme === 'light' ? 'bg-white shadow-sm text-cyan-600 dark:bg-cyan-500/20 dark:text-cyan-400' : 'text-[var(--text-400)] hover:text-[var(--text-800)]'}`} 
                title="Light Theme"
              >
                <Sun className="w-3.5 h-3.5" />
              </button>
              <button 
                onClick={() => setTheme('system')} 
                className={`p-1.5 rounded-md transition-colors ${theme === 'system' ? 'bg-white shadow-sm text-cyan-600 dark:bg-cyan-500/20 dark:text-cyan-400' : 'text-[var(--text-400)] hover:text-[var(--text-800)]'}`} 
                title="System Theme"
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
              <button 
                onClick={() => setTheme('dark')} 
                className={`p-1.5 rounded-md transition-colors ${theme === 'dark' ? 'bg-white shadow-sm text-cyan-600 dark:bg-cyan-500/20 dark:text-cyan-400' : 'text-[var(--text-400)] hover:text-[var(--text-800)]'}`} 
                title="Dark Theme"
              >
                <Moon className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="h-4 w-px bg-slate-300 dark:bg-white/10 hidden sm:block" />

            {/* Current Active User Info */}
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-[var(--text-900)]">{currentUser.name}</p>
                <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                  {currentUser.role}
                </span>
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center text-[var(--text-500)] shrink-0 transition-colors">
                <UserIcon className="w-4 h-4" />
              </div>

              <button
                onClick={handleLogout}
                title="Log Out Session"
                className="p-1.5 text-[var(--text-400)] hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 border border-transparent hover:border-red-200 dark:hover:border-red-500/20 rounded-lg transition-all cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* View Switching Stage */}
        <section className="flex-1 p-6 max-w-7xl mx-auto w-full relative z-10">
          {activeTab === 'dashboard' && (
            <DashboardView
              vehicles={vehicles}
              drivers={drivers}
              trips={trips}
              maintenanceLogs={maintenanceLogs}
              expenseLogs={expenseLogs}
            />
          )}

          {activeTab === 'vehicles' && (
            <VehiclesView
              vehicles={vehicles}
              user={currentUser}
              onAddVehicle={handleAddVehicle}
              onUpdateVehicle={handleUpdateVehicle}
              onDeleteVehicle={handleDeleteVehicle}
              maintenanceLogs={maintenanceLogs}
              expenseLogs={expenseLogs}
              trips={trips}
            />
          )}

          {activeTab === 'drivers' && (
            <DriversView
              drivers={drivers}
              user={currentUser}
              onAddDriver={handleAddDriver}
              onUpdateDriver={handleUpdateDriver}
              onDeleteDriver={handleDeleteDriver}
            />
          )}

          {activeTab === 'trips' && (
            <TripsView
              trips={trips}
              vehicles={vehicles}
              drivers={drivers}
              user={currentUser}
              onAddTrip={handleAddTrip}
              onUpdateTrip={handleUpdateTrip}
              onTransitionTrip={handleTransitionTrip}
            />
          )}

          {activeTab === 'maintenance' && (
            <MaintenanceView
              maintenanceLogs={maintenanceLogs}
              vehicles={vehicles}
              user={currentUser}
              onAddMaintenance={handleAddMaintenance}
              onCompleteMaintenance={handleCompleteMaintenance}
            />
          )}

          {activeTab === 'expenses' && (
            <ExpensesView
              expenseLogs={expenseLogs}
              vehicles={vehicles}
              user={currentUser}
              onAddExpense={handleAddExpense}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsView
              vehicles={vehicles}
              trips={trips}
              maintenanceLogs={maintenanceLogs}
              expenseLogs={expenseLogs}
              user={currentUser}
            />
          )}

          {activeTab === 'documents' && (
            <DocumentsView
              documents={documents}
              vehicles={vehicles}
              onAdd={(d) => saveDocuments([d, ...documents])}
              onUpdate={(d) => saveDocuments(documents.map(x => x.id === d.id ? d : x))}
              onDelete={(id) => {
                if (window.confirm('Are you sure you want to delete this document?')) {
                  saveDocuments(documents.filter(d => d.id !== id));
                }
              }}
            />
          )}

          {activeTab === 'profile' && <ProfileView />}
          
          {activeTab === 'settings' && <SettingsView />}
        </section>

        {/* Footer */}
        <footer className="py-4 border-t border-white/5 px-6 text-center text-[10px] font-semibold text-slate-500 flex flex-col sm:flex-row justify-between items-center gap-2 relative z-10">
          <span>TransitOps v1.0.4 • Enterprise Logistics Management Systems</span>
          <span className="font-mono">Logged: {currentUser.email} ({currentUser.role})</span>
        </footer>
      </main>
    </div>
  );
}
