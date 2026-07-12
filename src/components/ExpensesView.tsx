import React, { useState } from 'react';
import { 
  Coins, 
  Search, 
  Plus, 
  Fuel, 
  Calendar, 
  FileText, 
  TrendingUp, 
  CheckCircle2, 
  AlertCircle, 
  X,
  CreditCard,
  Gauge,
  Truck
} from 'lucide-react';
import { ExpenseLog, ExpenseType, Vehicle, User } from '../types';
import { formatCurrency, getVehicleCosts } from '../utils';

interface ExpensesViewProps {
  expenseLogs: ExpenseLog[];
  vehicles: Vehicle[];
  user: User;
  onAddExpense: (log: ExpenseLog) => void;
}

export default function ExpensesView({
  expenseLogs,
  vehicles,
  user,
  onAddExpense,
}: ExpensesViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('All');

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState('');

  // Form states
  const [vehicleReg, setVehicleReg] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [type, setType] = useState<ExpenseType>('Fuel');
  const [liters, setLiters] = useState<string>('50'); // string to handle empty easily
  const [cost, setCost] = useState<number>(100);
  const [notes, setNotes] = useState('');

  const eligibleVehicles = vehicles.filter((v) => v.status !== 'Retired');

  const handleOpenAdd = () => {
    setVehicleReg(eligibleVehicles[0]?.registrationNumber || '');
    setDate(new Date().toISOString().split('T')[0]);
    setType('Fuel');
    setLiters('50');
    setCost(100);
    setNotes('');
    setError('');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!vehicleReg || !date || cost <= 0) {
      setError('Please provide vehicle registration, expense date, and positive cost amount.');
      return;
    }

    const payload: ExpenseLog = {
      id: `EXP-${Date.now().toString().slice(-4)}`,
      vehicleRegistrationNumber: vehicleReg,
      date,
      type,
      cost,
      notes: notes.trim() || undefined,
    };

    if (type === 'Fuel') {
      const parsedLiters = Number(liters);
      if (isNaN(parsedLiters) || parsedLiters <= 0) {
        setError('Fuel logs require a positive number of liters filled.');
        return;
      }
      payload.liters = parsedLiters;
    }

    onAddExpense(payload);
    setIsModalOpen(false);
  };

  // High level totals
  const totalExpenses = expenseLogs.reduce((sum, log) => sum + log.cost, 0);
  const fuelTotal = expenseLogs.filter(l => l.type === 'Fuel').reduce((sum, l) => sum + l.cost, 0);
  const maintenanceTotal = expenseLogs.filter(l => l.type === 'Maintenance').reduce((sum, l) => sum + l.cost, 0);
  const tollTotal = expenseLogs.filter(l => l.type === 'Toll').reduce((sum, l) => sum + l.cost, 0);
  const otherTotal = expenseLogs.filter(l => l.type === 'Other').reduce((sum, l) => sum + l.cost, 0);

  // Filter logs
  const filteredLogs = expenseLogs.filter((log) => {
    const matchesSearch = 
      log.vehicleRegistrationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.notes && log.notes.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = typeFilter === 'All' || log.type === typeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 font-display">Fuel &amp; Expense tracking</h2>
          <p className="text-xs text-slate-500">Record fuel refills, toll card accounts, and independent repair costs</p>
        </div>
        <button
          onClick={handleOpenAdd}
          disabled={eligibleVehicles.length === 0}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-xl text-sm font-semibold shadow-sm hover:shadow transition-all cursor-pointer disabled:cursor-not-allowed"
        >
          <Plus className="w-4 h-4" />
          <span>Log New Expense</span>
        </button>
      </div>

      {/* Aggregate metrics widgets */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total logged</span>
          <p className="text-xl font-bold font-display text-indigo-600 mt-1">{formatCurrency(totalExpenses)}</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Fuel className="w-3.5 h-3.5 text-slate-400" /> Fuel Total
          </span>
          <p className="text-xl font-bold font-display text-slate-800 mt-1">{formatCurrency(fuelTotal)}</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Maintenance</span>
          <p className="text-xl font-bold font-display text-slate-800 mt-1">{formatCurrency(maintenanceTotal)}</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tolls / Transponders</span>
          <p className="text-xl font-bold font-display text-slate-800 mt-1">{formatCurrency(tollTotal)}</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm col-span-2 md:col-span-1 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Others</span>
          <p className="text-xl font-bold font-display text-slate-800 mt-1">{formatCurrency(otherTotal)}</p>
        </div>
      </div>

      {/* Content split panel: Operations overview vs dynamic expense tables */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Dynamic calculation list for Operational Cost per vehicle */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-sm font-display">Op Cost per Vehicle</h3>
            <p className="text-[10px] text-slate-400 font-bold">Sum of (Fuel + Maintenance + Other) per registration ID</p>
          </div>

          <div className="divide-y divide-slate-100 overflow-y-auto max-h-[350px] pr-2">
            {vehicles.map((v) => {
              const costs = getVehicleCosts(v.registrationNumber, [], expenseLogs);
              return (
                <div key={v.registrationNumber} className="py-2.5 flex items-center justify-between text-xs">
                  <div className="space-y-0.5">
                    <span className="font-mono text-[9px] font-bold bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">
                      {v.registrationNumber}
                    </span>
                    <p className="text-slate-800 font-bold">{v.name}</p>
                  </div>

                  <div className="text-right">
                    <p className="font-bold text-slate-900">{formatCurrency(costs.totalOperationalCost)}</p>
                    <p className="text-[9px] text-slate-400">Fuel: {formatCurrency(costs.fuelCost)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Expenses master table */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm lg:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="font-bold text-slate-900 text-sm font-display">Expense Audit Logs</h3>
            
            <div className="flex gap-2 text-xs">
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <Search className="w-3.5 h-3.5" />
                </span>
                <input
                  type="text"
                  placeholder="Filter by vehicle ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 outline-none text-slate-700"
                />
              </div>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none text-slate-700"
              >
                <option value="All">All Types</option>
                <option value="Fuel">Fuel</option>
                <option value="Toll">Toll</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-100 rounded-lg">
            <table className="w-full text-xs text-left text-slate-600">
              <thead className="text-[10px] text-slate-400 uppercase tracking-wider bg-slate-50 border-b border-slate-100 font-bold">
                <tr>
                  <th className="px-4 py-3">Expense ID</th>
                  <th className="px-4 py-3">Vehicle ID</th>
                  <th className="px-4 py-3">Expense Date</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Cost Amount</th>
                  <th className="px-4 py-3">Description / Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-semibold text-slate-800">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/50">
                    <td className="px-4 py-3 font-mono text-[10px] text-slate-400">{log.id}</td>
                    <td className="px-4 py-3 font-mono">{log.vehicleRegistrationNumber}</td>
                    <td className="px-4 py-3 font-mono">{log.date}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase ${
                        log.type === 'Fuel' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                        log.type === 'Maintenance' ? 'bg-purple-50 text-purple-700 border-purple-100' :
                        log.type === 'Toll' ? 'bg-sky-50 text-sky-700 border-sky-100' :
                        'bg-slate-100 text-slate-700 border-slate-200'
                      }`}>
                        {log.type === 'Fuel' && <Fuel className="w-3 h-3 shrink-0" />}
                        {log.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900">{formatCurrency(log.cost)}</td>
                    <td className="px-4 py-3 text-slate-500 font-medium max-w-[180px] truncate">
                      {log.type === 'Fuel' && log.liters ? `${log.liters} L filled. ` : ''}
                      {log.notes || 'Routine logging'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Log Expense Modal */}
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
                <Coins className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-950 text-lg font-display">Log New Expense Ticket</h3>
                <p className="text-xs text-slate-500">Record cash expenditures to audit fleet lifetime operations</p>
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
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                >
                  {eligibleVehicles.map((v) => (
                    <option key={v.registrationNumber} value={v.registrationNumber}>
                      {v.name} ({v.registrationNumber}) - {v.region}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 mb-1">Expense Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 mb-1">Expense Type Classification</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as ExpenseType)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  >
                    <option value="Fuel">Fuel Filling</option>
                    <option value="Toll">Toll Road Card</option>
                    <option value="Maintenance">Mechanical Parts/Service</option>
                    <option value="Other">Other Expenditures</option>
                  </select>
                </div>
              </div>

              {type === 'Fuel' && (
                <div>
                  <label className="block text-slate-700 mb-1">Fuel Volume (Liters)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={liters}
                    onChange={(e) => setLiters(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-slate-700 mb-1">Total Paid Cost (USD)</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={cost}
                  onChange={(e) => setCost(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none animate-pulse-once"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1">Notes / Description</label>
                <input
                  type="text"
                  placeholder="e.g. Fuel filling at Shell Gas station"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                />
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
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-sm cursor-pointer"
                >
                  Log Expense Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
