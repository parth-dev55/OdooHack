import React, { useState } from 'react';
import { 
  Truck, 
  Search, 
  Plus, 
  Edit2, 
  Trash2, 
  Eye, 
  AlertCircle, 
  Settings, 
  CheckCircle, 
  Wrench, 
  TrendingUp, 
  Coins, 
  Scale, 
  Gauge,
  X,
  MapPin
} from 'lucide-react';
import { Vehicle, VehicleType, VehicleStatus, User } from '../types';
import { formatCurrency, getVehicleCosts, getVehicleROI } from '../utils';

interface VehiclesViewProps {
  vehicles: Vehicle[];
  user: User;
  onAddVehicle: (vehicle: Vehicle) => void;
  onUpdateVehicle: (vehicle: Vehicle) => void;
  onDeleteVehicle: (regNumber: string) => void;
  maintenanceLogs: any[];
  expenseLogs: any[];
  trips: any[];
}

export default function VehiclesView({
  vehicles,
  user,
  onAddVehicle,
  onUpdateVehicle,
  onDeleteVehicle,
  maintenanceLogs,
  expenseLogs,
  trips,
}: VehiclesViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<string>('Registration');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [error, setError] = useState('');

  // Form Fields
  const [regNumber, setRegNumber] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState<VehicleType>('Heavy Duty Truck');
  const [maxLoad, setMaxLoad] = useState<number>(10000);
  const [odometer, setOdometer] = useState<number>(0);
  const [cost, setCost] = useState<number>(50000);
  const [status, setStatus] = useState<VehicleStatus>('Available');
  const [region, setRegion] = useState('North America');

  const canManage = user.role === 'Admin' || user.role === 'Dispatcher';
  const isOperator = user.role === 'Operator';

  const resetForm = () => {
    setRegNumber('');
    setName('');
    setType('Heavy Duty Truck');
    setMaxLoad(10000);
    setOdometer(0);
    setCost(50000);
    setStatus('Available');
    setRegion('North America');
    setEditingVehicle(null);
    setError('');
  };

  const handleOpenAdd = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (v: Vehicle) => {
    setEditingVehicle(v);
    setRegNumber(v.registrationNumber);
    setName(v.name);
    setType(v.type);
    setMaxLoad(v.maxLoadCapacity);
    setOdometer(v.odometer);
    setCost(v.acquisitionCost);
    setStatus(v.status);
    setRegion(v.region);
    setError('');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!regNumber.trim() || !name.trim() || !region.trim()) {
      setError('Registration Number, Name/Model, and Region are required.');
      return;
    }

    // Reg Number regex check
    const cleanReg = regNumber.trim().toUpperCase();

    // Check duplicate if adding
    if (!editingVehicle) {
      const exists = vehicles.some((v) => v.registrationNumber.toUpperCase() === cleanReg);
      if (exists) {
        setError(`A vehicle with Registration Number "${cleanReg}" already exists.`);
        return;
      }
    }

    if (maxLoad <= 0 || odometer < 0 || cost <= 0) {
      setError('Capacity, odometer, and acquisition cost must be realistic numbers.');
      return;
    }

    const payload: Vehicle = {
      registrationNumber: cleanReg,
      name: name.trim(),
      type,
      maxLoadCapacity: maxLoad,
      odometer,
      acquisitionCost: cost,
      status,
      region: region.trim(),
    };

    if (editingVehicle) {
      onUpdateVehicle(payload);
    } else {
      onAddVehicle(payload);
    }

    setIsModalOpen(false);
    resetForm();
  };

  // Filter and search logic
  const filteredVehicles = vehicles.filter((v) => {
    const matchesSearch = 
      v.registrationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || v.status === statusFilter;
    const matchesType = typeFilter === 'All' || v.type === typeFilter;
    const matchesRegion = regionFilter === 'All' || v.region === regionFilter;
    return matchesSearch && matchesStatus && matchesType && matchesRegion;
  }).sort((a, b) => {
    let valA: any = a.registrationNumber;
    let valB: any = b.registrationNumber;
    
    if (sortBy === 'Odometer') {
      valA = a.odometer; valB = b.odometer;
    } else if (sortBy === 'Acquisition Cost') {
      valA = a.acquisitionCost; valB = b.acquisitionCost;
    } else if (sortBy === 'ROI') {
      valA = getVehicleROI(a, trips, maintenanceLogs, expenseLogs).roi;
      valB = getVehicleROI(b, trips, maintenanceLogs, expenseLogs).roi;
    }

    if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  return (
    <div className="space-y-6">
      
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 font-display">Vehicle Registry Master</h2>
          <p className="text-xs text-slate-500">Log physical fleet inventory, active odometer logs, and financial profiles</p>
        </div>
        {canManage && (
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm hover:shadow transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Register Vehicle</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm grid grid-cols-1 md:grid-cols-5 gap-3">
        {/* Search */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search by reg number or model..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        {/* Status */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-700 outline-none"
        >
          <option value="All">All Statuses</option>
          <option value="Available">Available</option>
          <option value="On Trip">On Trip</option>
          <option value="In Shop">In Shop</option>
          <option value="Retired">Retired</option>
        </select>

        {/* Type */}
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-700 outline-none"
        >
          <option value="All">All Types</option>
          <option value="Heavy Duty Truck">Heavy Duty Truck</option>
          <option value="Box Truck">Box Truck</option>
          <option value="Delivery Van">Delivery Van</option>
          <option value="Utility Vehicle">Utility Vehicle</option>
        </select>

        {/* Region */}
        <select
          value={regionFilter}
          onChange={(e) => setRegionFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-700 outline-none"
        >
          <option value="All">All Regions</option>
          {Array.from(new Set(vehicles.map((v) => v.region))).map((reg) => (
            <option key={reg} value={reg}>
              {reg}
            </option>
          ))}
        </select>

        {/* Sort */}
        <div className="flex gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-700 outline-none"
          >
            <option value="Registration">Sort by Registration</option>
            <option value="Odometer">Sort by Odometer</option>
            <option value="Acquisition Cost">Sort by Cost</option>
            <option value="ROI">Sort by ROI</option>
          </select>
          <button
            onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
            className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-700 outline-none hover:bg-slate-100 transition-colors"
          >
            {sortOrder === 'asc' ? '↑' : '↓'}
          </button>
        </div>
      </div>

      {/* Grid of Vehicles */}
      {filteredVehicles.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-xl border border-slate-100 shadow-sm space-y-3">
          <div className="inline-flex p-4 bg-slate-50 rounded-full text-slate-400">
            <Truck className="w-10 h-10" />
          </div>
          <h3 className="font-semibold text-slate-800 text-base">No Vehicles Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try adjusting your active filter keywords or register a new asset into the master listing index above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filteredVehicles.map((vehicle) => {
            const costs = getVehicleCosts(vehicle.registrationNumber, maintenanceLogs, expenseLogs);
            const roiCalc = getVehicleROI(vehicle, trips, maintenanceLogs, expenseLogs);
            
            // Status Badges
            const statusStyles = {
              Available: 'bg-emerald-50 text-emerald-700 border-emerald-100',
              'On Trip': 'bg-blue-50 text-blue-700 border-blue-100',
              'In Shop': 'bg-amber-50 text-amber-700 border-amber-100',
              Retired: 'bg-slate-100 text-slate-600 border-slate-200',
            }[vehicle.status];

            return (
              <div 
                key={vehicle.registrationNumber}
                className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between hover:shadow transition-shadow relative overflow-hidden"
              >
                {/* Visual Accent */}
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${
                  vehicle.status === 'Available' ? 'bg-emerald-500' :
                  vehicle.status === 'On Trip' ? 'bg-blue-500' :
                  vehicle.status === 'In Shop' ? 'bg-amber-500' : 'bg-slate-400'
                }`} />

                {/* Card Top */}
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200">
                        {vehicle.registrationNumber}
                      </span>
                      <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full border ${statusStyles}`}>
                        {vehicle.status}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-base font-display">{vehicle.name}</h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <Truck className="w-3.5 h-3.5 text-indigo-500" />
                      <span>{vehicle.type}</span>
                      <span className="text-slate-300">•</span>
                      <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                      <span>{vehicle.region}</span>
                    </p>
                  </div>

                  <div className="flex gap-1">
                    {canManage && (
                      <button
                        onClick={() => handleOpenEdit(vehicle)}
                        title="Edit Details"
                        className="p-1.5 text-slate-400 hover:text-indigo-600 bg-slate-50 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer border border-slate-100"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    )}
                    {user.role === 'Admin' && (
                      <button
                        onClick={() => onDeleteVehicle(vehicle.registrationNumber)}
                        title="Deregister"
                        className="p-1.5 text-slate-400 hover:text-red-600 bg-slate-50 hover:bg-red-50 rounded-lg transition-colors cursor-pointer border border-slate-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Specs / Logistics */}
                <div className="grid grid-cols-3 gap-2 py-3 my-3 border-y border-slate-100 text-xs text-slate-500 font-medium">
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1">
                      <Scale className="w-3.5 h-3.5 text-slate-400" /> Max Load
                    </span>
                    <p className="text-slate-800 font-bold">{vehicle.maxLoadCapacity.toLocaleString()} kg</p>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1">
                      <Gauge className="w-3.5 h-3.5 text-slate-400" /> Odometer
                    </span>
                    <p className="text-slate-800 font-bold">{vehicle.odometer.toLocaleString()} km</p>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5 text-slate-400" /> Capital Cost
                    </span>
                    <p className="text-slate-800 font-bold">{formatCurrency(vehicle.acquisitionCost)}</p>
                  </div>
                </div>

                {/* Cost & ROI Panel */}
                <div className="bg-slate-50/50 p-3 rounded-lg border border-slate-100 grid grid-cols-3 gap-2 text-xs font-semibold">
                  <div>
                    <span className="block text-[10px] text-slate-400 font-bold">Total Op Cost</span>
                    <p className="text-slate-700">{formatCurrency(costs.totalOperationalCost)}</p>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400 font-bold">Completed Trips Rev</span>
                    <p className="text-slate-700">{formatCurrency(roiCalc.revenue)}</p>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400 font-bold">Computed ROI</span>
                    <p className={`font-bold ${roiCalc.roi >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                      {(roiCalc.roi * 100).toFixed(1)}%
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Vehicle Modal */}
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
                <Truck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-950 text-lg font-display">
                  {editingVehicle ? 'Edit Registered Vehicle' : 'Register New Fleet Vehicle'}
                </h3>
                <p className="text-xs text-slate-500">Provide legal license information and acquisition figures</p>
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
                {/* Registration ID */}
                <div>
                  <label className="block text-slate-700 mb-1">Registration Number (Unique)</label>
                  <input
                    type="text"
                    required
                    disabled={!!editingVehicle}
                    placeholder="e.g. TX-789-ABC"
                    value={regNumber}
                    onChange={(e) => setRegNumber(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none disabled:opacity-60 disabled:cursor-not-allowed"
                  />
                </div>

                {/* Model Name */}
                <div>
                  <label className="block text-slate-700 mb-1">Model / Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ford Transit 350"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  />
                </div>

                {/* Vehicle Type */}
                <div>
                  <label className="block text-slate-700 mb-1">Vehicle Class Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as VehicleType)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  >
                    <option value="Heavy Duty Truck">Heavy Duty Truck</option>
                    <option value="Box Truck">Box Truck</option>
                    <option value="Delivery Van">Delivery Van</option>
                    <option value="Utility Vehicle">Utility Vehicle</option>
                  </select>
                </div>

                {/* Region */}
                <div>
                  <label className="block text-slate-700 mb-1">Assigned Operational Region</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. North America, East Coast"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  />
                </div>

                {/* Maximum Payload */}
                <div>
                  <label className="block text-slate-700 mb-1">Max Load Capacity (kg)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={maxLoad}
                    onChange={(e) => setMaxLoad(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  />
                </div>

                {/* Odometer */}
                <div>
                  <label className="block text-slate-700 mb-1">Odometer Initial (km)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={odometer}
                    onChange={(e) => setOdometer(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  />
                </div>

                {/* Acquisition Cost */}
                <div>
                  <label className="block text-slate-700 mb-1">Acquisition Cost (USD)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    disabled={user.role !== 'Admin'}
                    value={cost}
                    onChange={(e) => setCost(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none disabled:opacity-60 disabled:cursor-not-allowed"
                  />
                </div>

                {/* Status Selection */}
                <div>
                  <label className="block text-slate-700 mb-1">Vehicle Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as VehicleStatus)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  >
                    <option value="Available">Available</option>
                    <option value="On Trip">On Trip</option>
                    <option value="In Shop">In Shop</option>
                    <option value="Retired">Retired</option>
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
                  {editingVehicle ? 'Apply Changes' : 'Confirm Registration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
