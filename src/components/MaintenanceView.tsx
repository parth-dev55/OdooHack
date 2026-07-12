import React, { useState } from 'react';
import { 
  Wrench, 
  Search, 
  Plus, 
  Calendar, 
  User, 
  CheckCircle, 
  AlertCircle, 
  X,
  FileText,
  Clock,
  ExternalLink,
  Coins
} from 'lucide-react';
import { MaintenanceLog, Vehicle, User as AppUser } from '../types';
import { formatCurrency } from '../utils';

interface MaintenanceViewProps {
  maintenanceLogs: MaintenanceLog[];
  vehicles: Vehicle[];
  user: AppUser;
  onAddMaintenance: (log: MaintenanceLog) => void;
  onCompleteMaintenance: (logId: string, finalCost: number) => void;
}

export default function MaintenanceView({
  maintenanceLogs,
  vehicles,
  user,
  onAddMaintenance,
  onCompleteMaintenance,
}: MaintenanceViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState('');

  // Form Fields
  const [vehicleReg, setVehicleReg] = useState('');
  const [description, setDescription] = useState('');
  const [cost, setCost] = useState<number>(250);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);

  // Completion modal state
  const [completingLogId, setCompletingLogId] = useState<string | null>(null);
  const [finalCost, setFinalCost] = useState<number>(0);

  // List of vehicles that can go into maintenance (all except retired or already in shop)
  const eligibleVehicles = vehicles.filter((v) => v.status !== 'Retired' && v.status !== 'In Shop');

  const handleOpenAdd = () => {
    setVehicleReg(eligibleVehicles[0]?.registrationNumber || '');
    setDescription('');
    setCost(250);
    setStartDate(new Date().toISOString().split('T')[0]);
    setError('');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!vehicleReg || !description.trim() || !startDate) {
      setError('Please provide vehicle registration, repair description, and start date.');
      return;
    }

    if (cost < 0) {
      setError('Estimated cost cannot be negative.');
      return;
    }

    const newLog: MaintenanceLog = {
      id: `MNT-${Date.now().toString().slice(-4)}`,
      vehicleRegistrationNumber: vehicleReg,
      startDate,
      description: description.trim(),
      cost,
      completed: false,
      loggedBy: user.name,
    };

    onAddMaintenance(newLog);
    setIsModalOpen(false);
  };

  const handleOpenCompletion = (log: MaintenanceLog) => {
    setCompletingLogId(log.id);
    setFinalCost(log.cost);
    setError('');
  };

  const handleCompleteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!completingLogId) return;

    if (finalCost < 0) {
      setError('Final repair cost cannot be negative.');
      return;
    }

    onCompleteMaintenance(completingLogId, finalCost);
    setCompletingLogId(null);
  };

  // Filter logs
  const filteredLogs = maintenanceLogs.filter((log) => {
    const vehicleName = vehicles.find((v) => v.registrationNumber === log.vehicleRegistrationNumber)?.name || '';
    const matchesSearch = 
      log.vehicleRegistrationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicleName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = 
      statusFilter === 'All' ||
      (statusFilter === 'Active' && !log.completed) ||
      (statusFilter === 'Completed' && log.completed);

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 font-display">Maintenance Logs &amp; Shop Workflow</h2>
          <p className="text-xs text-slate-500">Log repair tickets, auto-lock vehicle status to "In Shop", and audit final costs</p>
        </div>
        <button
          onClick={handleOpenAdd}
          disabled={eligibleVehicles.length === 0}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-xl text-sm font-semibold shadow-sm hover:shadow transition-all cursor-pointer disabled:cursor-not-allowed"
        >
          <Plus className="w-4 h-4" />
          <span>File Maintenance Ticket</span>
        </button>
      </div>

      {/* Filter bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search by vehicle ID, model, or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-700 outline-none"
        >
          <option value="All">All Tickets</option>
          <option value="Active">Active (In Shop)</option>
          <option value="Completed">Completed (Repaired)</option>
        </select>
      </div>

      {/* Log list */}
      {filteredLogs.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-xl border border-slate-100 shadow-sm space-y-3">
          <div className="inline-flex p-4 bg-slate-50 rounded-full text-slate-400">
            <Wrench className="w-10 h-10" />
          </div>
          <h3 className="font-semibold text-slate-800 text-base">No Maintenance Tickets Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            All vehicles are healthy! File a ticket to lock a vehicle in shop status.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredLogs.map((log) => {
            const vehicle = vehicles.find((v) => v.registrationNumber === log.vehicleRegistrationNumber);
            
            return (
              <div 
                key={log.id}
                className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between hover:shadow transition-shadow relative overflow-hidden"
              >
                {/* Accent lines */}
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${log.completed ? 'bg-emerald-500' : 'bg-amber-500'}`} />

                <div>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[9px] font-bold bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">
                          {log.id}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          log.completed 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                            : 'bg-amber-50 text-amber-700 border-amber-100'
                        }`}>
                          {log.completed ? 'Completed' : 'In Shop'}
                        </span>
                      </div>
                      <h3 className="font-bold text-slate-900 text-base font-display">
                        {vehicle?.name || log.vehicleRegistrationNumber}
                      </h3>
                      <p className="text-[10px] font-bold text-slate-400 font-mono">
                        Reg: {log.vehicleRegistrationNumber}
                      </p>
                    </div>

                    {!log.completed && (
                      <button
                        onClick={() => handleOpenCompletion(log)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-sm transition-colors cursor-pointer"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Complete repair</span>
                      </button>
                    )}
                  </div>

                  <p className="mt-3 text-xs text-slate-600 leading-relaxed font-medium bg-slate-50 p-2.5 rounded-lg border border-slate-100 flex items-start gap-2">
                    <FileText className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <span>{log.description}</span>
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs text-slate-500 font-semibold">
                  <div className="space-y-0.5">
                    <span className="block text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> Filed On
                    </span>
                    <p className="text-slate-800">{log.startDate}</p>
                  </div>

                  {log.completed && log.endDate && (
                    <div className="space-y-0.5">
                      <span className="block text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" /> Restored
                      </span>
                      <p className="text-slate-800">{log.endDate}</p>
                    </div>
                  )}

                  <div className="space-y-0.5">
                    <span className="block text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5" /> Repair Cost
                    </span>
                    <p className="text-slate-800 font-bold">{formatCurrency(log.cost)}</p>
                  </div>

                  <div className="space-y-0.5 col-span-2 sm:col-span-1">
                    <span className="block text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1">
                      <User className="w-3.5 h-3.5" /> Logged By
                    </span>
                    <p className="text-slate-800 truncate">{log.loggedBy}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* File Maintenance Ticket Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                <Wrench className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-950 text-lg font-display">File Maintenance Ticket</h3>
                <p className="text-xs text-slate-500">Locks vehicle status to "In Shop" and alerts dispatch</p>
              </div>
            </div>

            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-800 rounded-lg p-3 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-slate-700 mb-1">Select Vehicle</label>
                <select
                  value={vehicleReg}
                  onChange={(e) => setVehicleReg(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none animate-pulse-once"
                >
                  {eligibleVehicles.length === 0 ? (
                    <option value="">No Active Vehicles Available for Shop</option>
                  ) : (
                    eligibleVehicles.map((v) => (
                      <option key={v.registrationNumber} value={v.registrationNumber}>
                        {v.name} ({v.registrationNumber}) - {v.type}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 mb-1">Problem Description</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Describe the issues e.g. Squeaking brakes or dashboard check engine light is illuminated..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 mb-1">Estimated Cost (USD)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={cost}
                    onChange={(e) => setCost(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 mb-1">Entry Shop Date</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={eligibleVehicles.length === 0}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Confirm Entry to Shop
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Complete Repair Modal */}
      {completingLogId && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 relative">
            <button
              onClick={() => setCompletingLogId(null)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                <CheckCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-950 text-lg font-display">Log Completed Repairs</h3>
                <p className="text-xs text-slate-500">Record final mechanical costs and return asset to service pools</p>
              </div>
            </div>

            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-800 rounded-lg p-3 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleCompleteSubmit} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-slate-700 mb-1">Final Invoice Repair Cost (USD)</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={finalCost}
                  onChange={(e) => setFinalCost(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none animate-pulse-once"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Estimated filed cost was: <strong className="text-slate-700">{formatCurrency(maintenanceLogs.find(l => l.id === completingLogId)?.cost || 0)}</strong>.
                </p>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCompletingLogId(null)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold shadow-sm cursor-pointer"
                >
                  Restore to Pool (Available)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
