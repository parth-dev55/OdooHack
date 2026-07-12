import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  Plus, 
  Edit2, 
  Trash2, 
  AlertCircle, 
  Shield, 
  Phone, 
  CreditCard, 
  Calendar, 
  X,
  AlertTriangle,
  UserCheck
} from 'lucide-react';
import { Driver, DriverStatus, User } from '../types';

interface DriversViewProps {
  drivers: Driver[];
  user: User;
  onAddDriver: (driver: Driver) => void;
  onUpdateDriver: (driver: Driver) => void;
  onDeleteDriver: (id: string) => void;
}

export default function DriversView({
  drivers,
  user,
  onAddDriver,
  onUpdateDriver,
  onDeleteDriver,
}: DriversViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<string>('Name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
  const [error, setError] = useState('');

  // Form states
  const [name, setName] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [licenseCategory, setLicenseCategory] = useState('CDL Class A');
  const [licenseExpiryDate, setLicenseExpiryDate] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [safetyScore, setSafetyScore] = useState<number>(95);
  const [status, setStatus] = useState<DriverStatus>('Available');

  const canManage = user.role === 'Admin' || user.role === 'Dispatcher';

  const resetForm = () => {
    setName('');
    setLicenseNumber('');
    setLicenseCategory('CDL Class A');
    setLicenseExpiryDate('');
    setContactNumber('');
    setSafetyScore(95);
    setStatus('Available');
    setEditingDriver(null);
    setError('');
  };

  const handleOpenAdd = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (d: Driver) => {
    setEditingDriver(d);
    setName(d.name);
    setLicenseNumber(d.licenseNumber);
    setLicenseCategory(d.licenseCategory);
    setLicenseExpiryDate(d.licenseExpiryDate);
    setContactNumber(d.contactNumber);
    setSafetyScore(d.safetyScore);
    setStatus(d.status);
    setError('');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !licenseNumber.trim() || !licenseExpiryDate || !contactNumber.trim()) {
      setError('Name, license details, contact, and expiry dates are strictly required.');
      return;
    }

    if (safetyScore < 0 || safetyScore > 100) {
      setError('Safety score must sit securely between 0 and 100.');
      return;
    }

    const payload: Driver = {
      id: editingDriver ? editingDriver.id : `DRV-${Date.now().toString().slice(-4)}`,
      name: name.trim(),
      licenseNumber: licenseNumber.trim().toUpperCase(),
      licenseCategory,
      licenseExpiryDate,
      contactNumber: contactNumber.trim(),
      safetyScore,
      status,
    };

    if (editingDriver) {
      onUpdateDriver(payload);
    } else {
      onAddDriver(payload);
    }

    setIsModalOpen(false);
    resetForm();
  };

  // Helper: check license expiration state
  const getLicenseCompliance = (dateStr: string) => {
    const exp = new Date(dateStr);
    const now = new Date();
    const diffTime = exp.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { label: 'Expired', color: 'text-red-600 bg-red-50 border-red-100', icon: AlertCircle };
    }
    if (diffDays < 90) {
      return { label: `Expires in ${diffDays} days`, color: 'text-amber-600 bg-amber-50 border-amber-100', icon: AlertTriangle };
    }
    return { label: 'Valid License', color: 'text-emerald-600 bg-emerald-50 border-emerald-100', icon: UserCheck };
  };

  // Helper: color-code safety score
  const getSafetyScoreColor = (score: number) => {
    if (score >= 90) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (score >= 75) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-red-600 bg-red-50 border-red-200 animate-pulse';
  };

  // Filter & Search
  const filteredDrivers = drivers.filter((d) => {
    const matchesSearch = 
      d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.licenseNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || d.status === statusFilter;
    return matchesSearch && matchesStatus;
  }).sort((a, b) => {
    let valA: any = a.name;
    let valB: any = b.name;
    
    if (sortBy === 'Safety Score') {
      valA = a.safetyScore; valB = b.safetyScore;
    } else if (sortBy === 'License Expiry') {
      valA = new Date(a.licenseExpiryDate).getTime();
      valB = new Date(b.licenseExpiryDate).getTime();
    }

    if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  return (
    <div className="space-y-6">
      
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 font-display">Driver Management profiles</h2>
          <p className="text-xs text-slate-500">Track professional licensing compliance, contacts, and active safety performance indexes</p>
        </div>
        {canManage && (
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm hover:shadow transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Onboard Operator</span>
          </button>
        )}
      </div>

      {/* Filter panel */}
      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="relative md:col-span-2">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search by operator name or license..."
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
          <option value="All">All Statuses</option>
          <option value="Available">Available</option>
          <option value="On Trip">On Trip</option>
          <option value="Off Duty">Off Duty</option>
          <option value="Suspended">Suspended</option>
        </select>

        {/* Sort */}
        <div className="flex gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-700 outline-none"
          >
            <option value="Name">Sort by Name</option>
            <option value="Safety Score">Sort by Score</option>
            <option value="License Expiry">Sort by Expiry</option>
          </select>
          <button
            onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
            className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-700 outline-none hover:bg-slate-100 transition-colors"
          >
            {sortOrder === 'asc' ? '↑' : '↓'}
          </button>
        </div>
      </div>

      {/* Cards Grid */}
      {filteredDrivers.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-xl border border-slate-100 shadow-sm space-y-3">
          <div className="inline-flex p-4 bg-slate-50 rounded-full text-slate-400">
            <Users className="w-10 h-10" />
          </div>
          <h3 className="font-semibold text-slate-800 text-base">No Operators Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try adjusting your active filters or log a new driver to seed the platform.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredDrivers.map((driver) => {
            const compliance = getLicenseCompliance(driver.licenseExpiryDate);
            const ComplianceIcon = compliance.icon;
            
            // Status Badges
            const statusStyles = {
              Available: 'bg-emerald-50 text-emerald-700 border-emerald-100',
              'On Trip': 'bg-blue-50 text-blue-700 border-blue-100',
              'Off Duty': 'bg-slate-100 text-slate-600 border-slate-200',
              Suspended: 'bg-red-50 text-red-700 border-red-100',
            }[driver.status];

            return (
              <div 
                key={driver.id}
                className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between hover:shadow transition-all relative overflow-hidden"
              >
                {/* Visual Accent */}
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${
                  driver.status === 'Available' ? 'bg-emerald-500' :
                  driver.status === 'On Trip' ? 'bg-blue-500' :
                  driver.status === 'Off Duty' ? 'bg-slate-400' : 'bg-red-500'
                }`} />

                {/* Header info */}
                <div>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[9px] font-bold bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">
                          {driver.id}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusStyles}`}>
                          {driver.status}
                        </span>
                      </div>
                      <h3 className="font-bold text-slate-900 text-base font-display">{driver.name}</h3>
                    </div>

                    <div className="flex gap-1">
                      {canManage && (
                        <button
                          onClick={() => handleOpenEdit(driver)}
                          title="Edit Details"
                          className="p-1.5 text-slate-400 hover:text-indigo-600 bg-slate-50 hover:bg-indigo-50 border border-slate-100 rounded-lg transition-colors cursor-pointer"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      )}
                      {user.role === 'Admin' && (
                        <button
                          onClick={() => onDeleteDriver(driver.id)}
                          title="Offboard Operator"
                          className="p-1.5 text-slate-400 hover:text-red-600 bg-slate-50 hover:bg-red-50 border border-slate-100 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Profile properties */}
                  <div className="mt-4 space-y-2 text-xs font-semibold text-slate-600">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="text-slate-500">License ID:</span>
                      <span className="text-slate-800 font-mono">{driver.licenseNumber}</span>
                      <span className="text-slate-300">•</span>
                      <span className="text-slate-800">{driver.licenseCategory}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="text-slate-500">Expiry Date:</span>
                      <span className="text-slate-800">{driver.licenseExpiryDate}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="text-slate-500">Contact:</span>
                      <span className="text-slate-800">{driver.contactNumber}</span>
                    </div>
                  </div>
                </div>

                {/* Score & Compliance Footer */}
                <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3 items-center">
                  {/* Safety Score Indicator */}
                  <div className={`p-2 rounded-xl border flex flex-col items-center justify-center text-center ${getSafetyScoreColor(driver.safetyScore)}`}>
                    <span className="block text-[10px] text-slate-400 font-bold uppercase">Safety Index</span>
                    <p className="text-base font-bold font-mono">{driver.safetyScore}%</p>
                  </div>

                  {/* Compliance Indicator */}
                  <div className={`p-2 rounded-xl border flex flex-col items-center justify-center text-center ${compliance.color}`}>
                    <span className="block text-[10px] text-slate-400 font-bold uppercase">Compliance</span>
                    <p className="text-[10px] font-bold truncate w-full">{compliance.label}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Onboard / Edit Driver Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-950 text-lg font-display">
                  {editingDriver ? 'Update Operator Profile' : 'Onboard Fleet Driver'}
                </h3>
                <p className="text-xs text-slate-500">Register professional license certifications and contact logs</p>
              </div>
            </div>

            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-800 rounded-lg p-3 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Driver Name */}
                <div>
                  <label className="block text-slate-700 mb-1">Full Legal Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. John Miller"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  />
                </div>

                {/* Contact phone */}
                <div>
                  <label className="block text-slate-700 mb-1">Contact Phone Number</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. +1 (512) 555-0199"
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  />
                </div>

                {/* License Number */}
                <div>
                  <label className="block text-slate-700 mb-1">License ID Number</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. DL-TX88902"
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  />
                </div>

                {/* License Category */}
                <div>
                  <label className="block text-slate-700 mb-1">License Classification</label>
                  <select
                    value={licenseCategory}
                    onChange={(e) => setLicenseCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  >
                    <option value="CDL Class A">CDL Class A (Commercial Multi-Axle)</option>
                    <option value="CDL Class B">CDL Class B (Heavy Truck/Bus)</option>
                    <option value="Class C">Class C (Standard Passenger)</option>
                    <option value="Chauffeur">Chauffeur Certification</option>
                  </select>
                </div>

                {/* License Expiration */}
                <div>
                  <label className="block text-slate-700 mb-1">License Expiration Date</label>
                  <input
                    type="date"
                    required
                    value={licenseExpiryDate}
                    onChange={(e) => setLicenseExpiryDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  />
                </div>

                {/* Safety score */}
                <div>
                  <label className="block text-slate-700 mb-1">Onboarding Safety Score (0-100%)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    max="100"
                    value={safetyScore}
                    onChange={(e) => setSafetyScore(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  />
                </div>

                {/* Driver Status */}
                <div>
                  <label className="block text-slate-700 mb-1">Operator Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as DriverStatus)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  >
                    <option value="Available">Available</option>
                    <option value="On Trip">On Trip</option>
                    <option value="Off Duty">Off Duty</option>
                    <option value="Suspended">Suspended</option>
                  </select>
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
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-sm cursor-pointer"
                >
                  {editingDriver ? 'Save Profile' : 'Confirm Onboarding'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
