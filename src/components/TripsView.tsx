import React, { useState } from 'react';
import { 
  Navigation, 
  Search, 
  Plus, 
  MapPin, 
  ArrowRight, 
  Scale, 
  Gauge, 
  Coins, 
  AlertCircle, 
  User, 
  Truck, 
  CheckCircle, 
  X,
  FileText,
  Send,
  CheckSquare,
  Ban
} from 'lucide-react';
import { Trip, TripStatus, Vehicle, Driver, User as AppUser } from '../types';
import { formatCurrency } from '../utils';

interface TripsViewProps {
  trips: Trip[];
  vehicles: Vehicle[];
  drivers: Driver[];
  user: AppUser;
  onAddTrip: (trip: Trip) => void;
  onUpdateTrip: (trip: Trip) => void;
  onTransitionTrip: (
    tripId: string, 
    newStatus: TripStatus, 
    meta?: { endOdometer?: number; revenue?: number }
  ) => void;
}

export default function TripsView({
  trips,
  vehicles,
  drivers,
  user,
  onAddTrip,
  onUpdateTrip,
  onTransitionTrip,
}: TripsViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  // New Trip modal states
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [error, setError] = useState('');

  // Form Fields
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [selectedVehicleReg, setSelectedVehicleReg] = useState('');
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [cargoWeight, setCargoWeight] = useState<number>(0);
  const [plannedDistance, setPlannedDistance] = useState<number>(0);
  const [estimatedRevenue, setEstimatedRevenue] = useState<number>(0);

  // Transition / Completion states
  const [completionTripId, setCompletionTripId] = useState<string | null>(null);
  const [finalOdometer, setFinalOdometer] = useState<number>(0);
  const [finalRevenue, setFinalRevenue] = useState<number>(0);

  const canDispatch = user.role === 'Admin' || user.role === 'Dispatcher';

  // Get matching Vehicle or Driver
  const getVehicle = (reg: string) => vehicles.find((v) => v.registrationNumber === reg);
  const getDriver = (id: string) => drivers.find((d) => d.id === id);

  // List of truly available assets (for creating trips)
  const availableVehicles = vehicles.filter((v) => v.status === 'Available');
  const availableDrivers = drivers.filter((d) => d.status === 'Available');

  const handleOpenCreate = () => {
    setSource('');
    setDestination('');
    setSelectedVehicleReg(availableVehicles[0]?.registrationNumber || '');
    setSelectedDriverId(availableDrivers[0]?.id || '');
    setCargoWeight(500);
    setPlannedDistance(150);
    setEstimatedRevenue(450);
    setError('');
    setIsCreateOpen(true);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!source.trim() || !destination.trim() || !selectedVehicleReg || !selectedDriverId) {
      setError('Please provide source, destination, vehicle, and driver.');
      return;
    }

    const vehicle = getVehicle(selectedVehicleReg);
    if (!vehicle) {
      setError('Selected vehicle not found.');
      return;
    }

    // Cargo weight validation (must not exceed maximum load capacity)
    if (cargoWeight > vehicle.maxLoadCapacity) {
      setError(`Overload error! Cargo weight (${cargoWeight.toLocaleString()} kg) exceeds selected vehicle maximum load capacity (${vehicle.maxLoadCapacity.toLocaleString()} kg).`);
      return;
    }

    if (plannedDistance <= 0 || estimatedRevenue <= 0) {
      setError('Distance and revenue estimates must be realistic positive numbers.');
      return;
    }

    const newTrip: Trip = {
      id: `TRP-${Date.now().toString().slice(-4)}`,
      source: source.trim(),
      destination: destination.trim(),
      vehicleRegistrationNumber: selectedVehicleReg,
      driverId: selectedDriverId,
      cargoWeight,
      plannedDistance,
      status: 'Draft',
      revenue: estimatedRevenue,
      createdAt: new Date().toISOString(),
    };

    onAddTrip(newTrip);
    setIsCreateOpen(false);
  };

  // Open Completion Modal
  const handleOpenCompletion = (trip: Trip) => {
    const v = getVehicle(trip.vehicleRegistrationNumber);
    setCompletionTripId(trip.id);
    setFinalOdometer((v?.odometer || 0) + trip.plannedDistance);
    setFinalRevenue(trip.revenue);
    setError('');
  };

  const handleCompleteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!completionTripId) return;

    const trip = trips.find((t) => t.id === completionTripId);
    if (!trip) return;

    const v = getVehicle(trip.vehicleRegistrationNumber);
    if (v && finalOdometer < v.odometer) {
      setError(`Final odometer cannot be less than current vehicle odometer (${v.odometer.toLocaleString()} km).`);
      return;
    }

    onTransitionTrip(completionTripId, 'Completed', {
      endOdometer: finalOdometer,
      revenue: finalRevenue,
    });

    setCompletionTripId(null);
  };

  // Filter trips
  const filteredTrips = trips.filter((t) => {
    const matchesSearch = 
      t.source.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 font-display">Trips &amp; Dispatch Console</h2>
          <p className="text-xs text-slate-500">Route logistics payloads, authorize driver dispatches, and audit trip logs</p>
        </div>
        {canDispatch && (
          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm hover:shadow transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Plan Dispatch Trip</span>
          </button>
        )}
      </div>

      {/* Filter panel */}
      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search by source, destination or trip ID..."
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
          <option value="All">All Dispatch States</option>
          <option value="Draft">Draft</option>
          <option value="Dispatched">Dispatched</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {/* Grid of trips */}
      {filteredTrips.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-xl border border-slate-100 shadow-sm space-y-3">
          <div className="inline-flex p-4 bg-slate-50 rounded-full text-slate-400">
            <Navigation className="w-10 h-10" />
          </div>
          <h3 className="font-semibold text-slate-800 text-base">No Trips Planned</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Plan a dispatch route above or change your active filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredTrips.map((trip) => {
            const vehicle = getVehicle(trip.vehicleRegistrationNumber);
            const driver = getDriver(trip.driverId);

            // Life cycle stepper colors
            const badgeStyles = {
              Draft: 'bg-slate-100 text-slate-700 border-slate-200',
              Dispatched: 'bg-blue-50 text-blue-700 border-blue-100 animate-pulse',
              Completed: 'bg-emerald-50 text-emerald-700 border-emerald-100',
              Cancelled: 'bg-red-50 text-red-600 border-red-100',
            }[trip.status];

            return (
              <div 
                key={trip.id}
                className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between md:items-center gap-6 hover:shadow transition-shadow"
              >
                {/* Router specs */}
                <div className="space-y-3 shrink-0 md:w-1/3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200">
                      {trip.id}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badgeStyles}`}>
                      {trip.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 flex flex-col items-center justify-center gap-1 font-mono text-[10px] font-semibold text-slate-600 shrink-0 w-10">
                      <MapPin className="w-4 h-4 text-indigo-500" />
                      <span>SRC</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm font-display">{trip.source}</h4>
                      <p className="text-[10px] text-slate-400 font-semibold uppercase">Origin Base</p>
                    </div>
                  </div>

                  <div className="pl-5 border-l-2 border-dashed border-indigo-200 py-1" />

                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 flex flex-col items-center justify-center gap-1 font-mono text-[10px] font-semibold text-slate-600 shrink-0 w-10">
                      <MapPin className="w-4 h-4 text-emerald-500" />
                      <span>DEST</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm font-display">{trip.destination}</h4>
                      <p className="text-[10px] text-slate-400 font-semibold uppercase">Destination base</p>
                    </div>
                  </div>
                </div>

                {/* Assigned Resources details */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 flex-1 md:px-6 border-t md:border-t-0 md:border-x border-slate-100 pt-4 md:pt-0">
                  <div className="space-y-0.5">
                    <span className="block text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1">
                      <Truck className="w-3.5 h-3.5" /> Fleet Vehicle
                    </span>
                    <p className="text-xs text-slate-800 font-bold truncate">
                      {vehicle?.name || trip.vehicleRegistrationNumber}
                    </p>
                    <p className="text-[10px] text-slate-400 font-semibold font-mono">{trip.vehicleRegistrationNumber}</p>
                  </div>

                  <div className="space-y-0.5">
                    <span className="block text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1">
                      <User className="w-3.5 h-3.5" /> Assigned Driver
                    </span>
                    <p className="text-xs text-slate-800 font-bold truncate">
                      {driver?.name || 'Unassigned'}
                    </p>
                    <p className="text-[10px] text-slate-400 font-semibold">Score: {driver?.safetyScore}%</p>
                  </div>

                  <div className="space-y-0.5">
                    <span className="block text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1">
                      <Scale className="w-3.5 h-3.5" /> Cargo Weight
                    </span>
                    <p className="text-xs text-slate-800 font-bold">{trip.cargoWeight.toLocaleString()} kg</p>
                    <p className="text-[10px] text-slate-400 font-semibold">Max: {vehicle?.maxLoadCapacity.toLocaleString()} kg</p>
                  </div>

                  <div className="space-y-0.5">
                    <span className="block text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5" /> Rev Yield
                    </span>
                    <p className="text-xs text-emerald-600 font-bold">{formatCurrency(trip.revenue)}</p>
                    <p className="text-[10px] text-slate-400 font-semibold">Dist: {trip.plannedDistance} km</p>
                  </div>
                </div>

                {/* Workflow Transitions */}
                <div className="flex flex-col gap-2 shrink-0 md:w-48 pt-4 md:pt-0 border-t md:border-t-0 border-slate-100">
                  {trip.status === 'Draft' && canDispatch && (
                    <>
                      <button
                        onClick={() => onTransitionTrip(trip.id, 'Dispatched')}
                        className="w-full flex items-center justify-center gap-1.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-sm transition-colors cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Dispatch Vehicle</span>
                      </button>
                      <button
                        onClick={() => onTransitionTrip(trip.id, 'Cancelled')}
                        className="w-full flex items-center justify-center gap-1.5 py-1.5 bg-slate-50 hover:bg-red-50 text-slate-600 hover:text-red-600 border border-slate-200 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Ban className="w-3.5 h-3.5" />
                        <span>Cancel Trip</span>
                      </button>
                    </>
                  )}

                  {trip.status === 'Dispatched' && (
                    <>
                      <button
                        onClick={() => handleOpenCompletion(trip)}
                        className="w-full flex items-center justify-center gap-1.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-sm transition-colors cursor-pointer"
                      >
                        <CheckSquare className="w-3.5 h-3.5" />
                        <span>Log Completed Trip</span>
                      </button>
                      {canDispatch && (
                        <button
                          onClick={() => onTransitionTrip(trip.id, 'Cancelled')}
                          className="w-full flex items-center justify-center gap-1.5 py-1.5 bg-slate-50 hover:bg-red-50 text-slate-600 hover:text-red-600 border border-slate-200 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                        >
                          <Ban className="w-3.5 h-3.5" />
                          <span>Abort Trip</span>
                        </button>
                      )}
                    </>
                  )}

                  {trip.status === 'Completed' && (
                    <div className="p-2.5 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-lg text-xs font-semibold text-center flex items-center justify-center gap-1.5">
                      <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>Delivery Confirmed</span>
                    </div>
                  )}

                  {trip.status === 'Cancelled' && (
                    <div className="p-2.5 bg-red-50 border border-red-100 text-red-800 rounded-lg text-xs font-semibold text-center flex items-center justify-center gap-1.5">
                      <Ban className="w-4 h-4 text-red-500 shrink-0" />
                      <span>Trip Cancelled</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Plan Dispatch Trip Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsCreateOpen(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                <Navigation className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-950 text-lg font-display">Plan Dispatch Route</h3>
                <p className="text-xs text-slate-500">Coordinate and deploy assets for active freight payloads</p>
              </div>
            </div>

            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-800 rounded-lg p-3 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Source */}
                <div>
                  <label className="block text-slate-700 mb-1">Origin City / Source</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Austin, TX"
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  />
                </div>

                {/* Destination */}
                <div>
                  <label className="block text-slate-700 mb-1">Destination City</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dallas, TX"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  />
                </div>

                {/* Vehicle Choice */}
                <div>
                  <label className="block text-slate-700 mb-1">Select Available Vehicle</label>
                  <select
                    value={selectedVehicleReg}
                    onChange={(e) => setSelectedVehicleReg(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  >
                    {availableVehicles.length === 0 ? (
                      <option value="">No Available Vehicles in Pool</option>
                    ) : (
                      availableVehicles.map((v) => (
                        <option key={v.registrationNumber} value={v.registrationNumber}>
                          {v.name} ({v.registrationNumber}) - Capacity: {v.maxLoadCapacity.toLocaleString()}kg
                        </option>
                      ))
                    )}
                  </select>
                </div>

                {/* Driver Choice */}
                <div>
                  <label className="block text-slate-700 mb-1">Select Available Driver</label>
                  <select
                    value={selectedDriverId}
                    onChange={(e) => setSelectedDriverId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  >
                    {availableDrivers.length === 0 ? (
                      <option value="">No Available Drivers in Pool</option>
                    ) : (
                      availableDrivers.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.id}) - Safety Score: {d.safetyScore}%
                        </option>
                      ))
                    )}
                  </select>
                </div>

                {/* Cargo weight */}
                <div>
                  <label className="block text-slate-700 mb-1">Cargo Payload Weight (kg)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={cargoWeight}
                    onChange={(e) => setCargoWeight(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  />
                  {selectedVehicleReg && cargoWeight > (getVehicle(selectedVehicleReg)?.maxLoadCapacity || 0) && (
                    <p className="text-red-500 text-[10px] mt-1 flex items-center gap-1 font-bold">
                      <AlertCircle className="w-3.5 h-3.5" /> Warning: Payload exceeds vehicle maximum load limit.
                    </p>
                  )}
                </div>

                {/* Distance */}
                <div>
                  <label className="block text-slate-700 mb-1">Planned Distance (km)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={plannedDistance}
                    onChange={(e) => setPlannedDistance(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  />
                </div>

                {/* Revenue Estimation */}
                <div>
                  <label className="block text-slate-700 mb-1">Estimated Trip Revenue (USD)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={estimatedRevenue}
                    onChange={(e) => setEstimatedRevenue(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={availableVehicles.length === 0 || availableDrivers.length === 0}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Confirm Dispatch Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Log Completed Trip Modal */}
      {completionTripId && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 relative">
            <button
              onClick={() => setCompletionTripId(null)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                <CheckSquare className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-950 text-lg font-display">Confirm Trip Completion</h3>
                <p className="text-xs text-slate-500">Record actual operational outcomes and final odometer state</p>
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
                <label className="block text-slate-700 mb-1">Final Vehicle Odometer (km)</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={finalOdometer}
                  onChange={(e) => setFinalOdometer(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Current vehicle odometer reading: <strong className="text-slate-700">
                    {getVehicle(trips.find(t => t.id === completionTripId)?.vehicleRegistrationNumber || '')?.odometer.toLocaleString()} km
                  </strong>.
                </p>
              </div>

              <div>
                <label className="block text-slate-700 mb-1">Actual Completed Trip Revenue (USD)</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={finalRevenue}
                  onChange={(e) => setFinalRevenue(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCompletionTripId(null)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold shadow-sm cursor-pointer"
                >
                  Save &amp; Open Vehicle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
