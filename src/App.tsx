import React, { useState, useEffect } from 'react';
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
  Cpu
} from 'lucide-react';

import { User, Vehicle, Driver, Trip, MaintenanceLog, ExpenseLog, TripStatus, UserRole } from './types';
import { 
  INITIAL_VEHICLES, 
  INITIAL_DRIVERS, 
  INITIAL_TRIPS, 
  INITIAL_MAINTENANCE, 
  INITIAL_EXPENSES 
} from './initialData';

// Views
import LoginForm from './components/LoginForm';
import DashboardView from './components/DashboardView';
import VehiclesView from './components/VehiclesView';
import DriversView from './components/DriversView';
import TripsView from './components/TripsView';
import MaintenanceView from './components/MaintenanceView';
import ExpensesView from './components/ExpensesView';
import ReportsView from './components/ReportsView';

export default function App() {
  // Authentication State
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('transitops_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Navigation state
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Core Database States
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [maintenanceLogs, setMaintenanceLogs] = useState<MaintenanceLog[]>([]);
  const [expenseLogs, setExpenseLogs] = useState<ExpenseLog[]>([]);

  // Load and seed initial database
  useEffect(() => {
    const localVehicles = localStorage.getItem('transitops_vehicles');
    const localDrivers = localStorage.getItem('transitops_drivers');
    const localTrips = localStorage.getItem('transitops_trips');
    const localMaint = localStorage.getItem('transitops_maintenance');
    const localExpenses = localStorage.getItem('transitops_expenses');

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

  // Auth Handlers
  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('transitops_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('transitops_user');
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
      
      setVehicles(INITIAL_VEHICLES);
      setDrivers(INITIAL_DRIVERS);
      setTrips(INITIAL_TRIPS);
      setMaintenanceLogs(INITIAL_MAINTENANCE);
      setExpenseLogs(INITIAL_EXPENSES);

      localStorage.setItem('transitops_vehicles', JSON.stringify(INITIAL_VEHICLES));
      localStorage.setItem('transitops_drivers', JSON.stringify(INITIAL_DRIVERS));
      localStorage.setItem('transitops_trips', JSON.stringify(INITIAL_TRIPS));
      localStorage.setItem('transitops_maintenance', JSON.stringify(INITIAL_MAINTENANCE));
      localStorage.setItem('transitops_expenses', JSON.stringify(INITIAL_EXPENSES));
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

  // Render Login if unauthenticated
  if (!currentUser) {
    return <LoginForm onLogin={handleLogin} />;
  }

  // Tabs layout navigation helpers
  const tabs = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, roles: ['Admin', 'Dispatcher', 'Operator'] },
    { id: 'vehicles', name: 'Vehicles', icon: Truck, roles: ['Admin', 'Dispatcher', 'Operator'] },
    { id: 'drivers', name: 'Drivers', icon: Users, roles: ['Admin', 'Dispatcher'] },
    { id: 'trips', name: 'Dispatch & Trips', icon: Navigation, roles: ['Admin', 'Dispatcher', 'Operator'] },
    { id: 'maintenance', name: 'Maintenance Log', icon: Wrench, roles: ['Admin', 'Dispatcher', 'Operator'] },
    { id: 'expenses', name: 'Fuel & Expenses', icon: Coins, roles: ['Admin', 'Dispatcher', 'Operator'] },
    { id: 'reports', name: 'Reports & ROI', icon: BarChart4, roles: ['Admin', 'Dispatcher'] },
  ];

  // Filter allowed tabs based on role
  const allowedTabs = tabs.filter((t) => t.roles.includes(currentUser.role));

  const CurrentTabIcon = allowedTabs.find(t => t.id === activeTab)?.icon || LayoutDashboard;

  return (
    <div className="min-h-screen bg-[#05060b] flex flex-col md:flex-row relative text-slate-300">
      
      {/* Dynamic Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-[#080a0f] text-slate-300 border-r border-white/5 shrink-0 h-screen sticky top-0">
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
      <header className="md:hidden bg-[#080a0f] border-b border-white/5 text-white flex items-center justify-between px-4 py-3 sticky top-0 z-40 shadow">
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
          <div className="relative flex flex-col w-4/5 max-w-xs bg-[#080a0f] border-r border-white/5 text-slate-300 p-6 z-40 h-full animate-slide-right">
            <div className="flex items-center gap-3 mb-8 border-b border-white/5 pb-4">
              <Truck className="w-6 h-6 text-cyan-400" />
              <span className="font-bold text-white text-base font-display">TransitOps</span>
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
        <header className="bg-white/5 backdrop-blur-md border-b border-white/5 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0 relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-white/5 border border-white/10 text-cyan-400 rounded-lg hidden sm:block">
              <CurrentTabIcon className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-bold text-white font-display capitalize">
              {activeTab.replace('-', ' ')}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3.5">
            {/* Quick RBAC Role-Switching Control (Excellent review tool) */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider hidden lg:inline">
                Test Role Badge:
              </span>
              <select
                value={currentUser.role}
                onChange={(e) => handleRoleSwitch(e.target.value as UserRole)}
                className="bg-white/5 hover:bg-white/10 border border-white/10 text-cyan-400 text-[10px] font-bold rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-cyan-500 cursor-pointer transition-colors"
                title="Switch active session role dynamically for review"
              >
                <option value="Admin">Administrator (Full Access)</option>
                <option value="Dispatcher">Dispatcher (Operations)</option>
                <option value="Operator">Maintenance Operator</option>
              </select>
            </div>

            <div className="h-4 w-px bg-white/10 hidden sm:block" />

            {/* Current Active User Info */}
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-white">{currentUser.name}</p>
                <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-cyan-400">
                  {currentUser.role}
                </span>
              </div>
              <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 shrink-0">
                <UserIcon className="w-4 h-4" />
              </div>

              <button
                onClick={handleLogout}
                title="Log Out Session"
                className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 rounded-lg transition-all cursor-pointer"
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
