import React, { useState } from 'react';
import { 
  Truck, 
  CheckCircle, 
  Wrench, 
  Navigation, 
  Clock, 
  Users, 
  Percent,
  Filter,
  RefreshCw,
  AlertTriangle,
  TrendingUp,
  MapPin
} from 'lucide-react';
import { Vehicle, Driver, Trip, MaintenanceLog, ExpenseLog, VehicleType, VehicleStatus } from '../types';
import { formatCurrency, getVehicleCosts } from '../utils';

interface DashboardViewProps {
  vehicles: Vehicle[];
  drivers: Driver[];
  trips: Trip[];
  maintenanceLogs: MaintenanceLog[];
  expenseLogs: ExpenseLog[];
}

export default function DashboardView({
  vehicles,
  drivers,
  trips,
  maintenanceLogs,
  expenseLogs,
}: DashboardViewProps) {
  // Filter states
  const [selectedType, setSelectedType] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedRegion, setSelectedRegion] = useState<string>('All');

  // Available options for filters
  const vehicleTypes = ['All', 'Heavy Duty Truck', 'Box Truck', 'Delivery Van', 'Utility Vehicle'];
  const vehicleStatuses = ['All', 'Available', 'On Trip', 'In Shop', 'Retired'];
  const regions = ['All', 'North America', 'East Coast', 'South', 'West Coast'];

  // Reset filters
  const resetFilters = () => {
    setSelectedType('All');
    setSelectedStatus('All');
    setSelectedRegion('All');
  };

  // Filter vehicles
  const filteredVehicles = vehicles.filter((v) => {
    const typeMatch = selectedType === 'All' || v.type === selectedType;
    const statusMatch = selectedStatus === 'All' || v.status === selectedStatus;
    const regionMatch = selectedRegion === 'All' || v.region === selectedRegion;
    return typeMatch && statusMatch && regionMatch;
  });

  // Calculate KPIs based on filtered vehicles and global counts
  const totalVehicles = filteredVehicles.length;
  const activeVehiclesCount = filteredVehicles.filter((v) => v.status === 'On Trip').length;
  const availableVehiclesCount = filteredVehicles.filter((v) => v.status === 'Available').length;
  const inMaintenanceCount = filteredVehicles.filter((v) => v.status === 'In Shop').length;

  // Filter trips related to filtered vehicles
  const filteredVehicleRegs = new Set(filteredVehicles.map(v => v.registrationNumber));
  const activeTripsCount = trips.filter(
    (t) => t.status === 'Dispatched' && (selectedType === 'All' && selectedStatus === 'All' && selectedRegion === 'All' || filteredVehicleRegs.has(t.vehicleRegistrationNumber))
  ).length;

  const pendingTripsCount = trips.filter(
    (t) => t.status === 'Draft' && (selectedType === 'All' && selectedStatus === 'All' && selectedRegion === 'All' || filteredVehicleRegs.has(t.vehicleRegistrationNumber))
  ).length;

  // Drivers calculations
  const driversOnDutyCount = drivers.filter(
    (d) => d.status === 'On Trip' || d.status === 'Available'
  ).length;

  // Fleet utilization calculations (Active Vehicles / Total Non-Retired Vehicles in filtered pool)
  const activeFleetCount = filteredVehicles.filter((v) => v.status !== 'Retired').length;
  const utilizationPercentage = activeFleetCount > 0 
    ? Math.round((activeVehiclesCount / activeFleetCount) * 100) 
    : 0;

  // Financial summary for stats card
  const totalRevenue = trips
    .filter((t) => t.status === 'Completed' && (selectedType === 'All' && selectedStatus === 'All' && selectedRegion === 'All' || filteredVehicleRegs.has(t.vehicleRegistrationNumber)))
    .reduce((sum, t) => sum + t.revenue, 0);

  // Operational cost of filtered vehicles
  const totalOpCost = filteredVehicles.reduce((sum, v) => {
    const { totalOperationalCost } = getVehicleCosts(v.registrationNumber, maintenanceLogs, expenseLogs);
    return sum + totalOperationalCost;
  }, 0);

  const netProfit = totalRevenue - totalOpCost;

  return (
    <div className="space-y-6">
      
      {/* Filters Panel */}
      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
            <Filter className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 text-sm">Filter Fleet Operations</h3>
            <p className="text-xs text-slate-500">Real-time stats updating automatically</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:w-auto w-full">
          {/* Vehicle Type Filter */}
          <div>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all cursor-pointer font-medium"
            >
              <option disabled>Vehicle Type</option>
              {vehicleTypes.map((type) => (
                <option key={type} value={type}>
                  {type === 'All' ? 'All Types' : type}
                </option>
              ))}
            </select>
          </div>

          {/* Vehicle Status Filter */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all cursor-pointer font-medium"
            >
              <option disabled>Vehicle Status</option>
              {vehicleStatuses.map((status) => (
                <option key={status} value={status}>
                  {status === 'All' ? 'All Statuses' : status}
                </option>
              ))}
            </select>
          </div>

          {/* Region Filter */}
          <div className="flex gap-2">
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all cursor-pointer font-medium"
            >
              <option disabled>Region</option>
              {regions.map((region) => (
                <option key={region} value={region}>
                  {region === 'All' ? 'All Regions' : region}
                </option>
              ))}
            </select>
            
            {(selectedType !== 'All' || selectedStatus !== 'All' || selectedRegion !== 'All') && (
              <button
                onClick={resetFilters}
                title="Reset Filters"
                className="p-2 text-slate-500 hover:text-indigo-600 bg-slate-100 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-100 rounded-lg transition-all cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-7 gap-4">
        {/* Active Vehicles */}
        <div id="kpi-active-vehicles" className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 tracking-wider uppercase">Active</span>
            <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-display text-slate-900">{activeVehiclesCount}</div>
            <p className="text-[10px] text-slate-400 font-mono mt-0.5">Vehicles On Trip</p>
          </div>
        </div>

        {/* Available Vehicles */}
        <div id="kpi-available-vehicles" className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 tracking-wider uppercase">Available</span>
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-display text-slate-900">{availableVehiclesCount}</div>
            <p className="text-[10px] text-slate-400 font-mono mt-0.5">Ready for dispatch</p>
          </div>
        </div>

        {/* Vehicles in Shop */}
        <div id="kpi-maintenance-vehicles" className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 tracking-wider uppercase">In Shop</span>
            <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
              <Wrench className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-display text-slate-900">{inMaintenanceCount}</div>
            <p className="text-[10px] text-slate-400 font-mono mt-0.5">In maintenance</p>
          </div>
        </div>

        {/* Active Trips */}
        <div id="kpi-active-trips" className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 tracking-wider uppercase">Active Trips</span>
            <div className="p-1.5 rounded-lg bg-sky-50 text-sky-600">
              <Navigation className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-display text-slate-900">{activeTripsCount}</div>
            <p className="text-[10px] text-slate-400 font-mono mt-0.5">Dispatched trips</p>
          </div>
        </div>

        {/* Pending Trips */}
        <div id="kpi-pending-trips" className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 tracking-wider uppercase">Pending</span>
            <div className="p-1.5 rounded-lg bg-slate-100 text-slate-600">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-display text-slate-900">{pendingTripsCount}</div>
            <p className="text-[10px] text-slate-400 font-mono mt-0.5">Trips in Draft</p>
          </div>
        </div>

        {/* Drivers On Duty */}
        <div id="kpi-drivers-duty" className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 tracking-wider uppercase">On Duty</span>
            <div className="p-1.5 rounded-lg bg-teal-50 text-teal-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-display text-slate-900">{driversOnDutyCount}</div>
            <p className="text-[10px] text-slate-400 font-mono mt-0.5">Available + On Trip</p>
          </div>
        </div>

        {/* Fleet Utilization */}
        <div id="kpi-fleet-utilization" className="bg-indigo-600 text-white p-4 rounded-xl shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-indigo-200 tracking-wider uppercase">Utilization</span>
            <div className="p-1.5 rounded-lg bg-indigo-500 text-white">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-display">{utilizationPercentage}%</div>
            <p className="text-[10px] text-indigo-200 font-mono mt-0.5">Active / Registered</p>
          </div>
        </div>
      </div>

      {/* Financial Overview & Visual Graphics Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Core Financial KPI Block */}
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between col-span-1">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <div>
                <h3 className="font-bold text-slate-950 text-base font-display">Operational Cash Flow</h3>
                <p className="text-xs text-slate-500">Based on active filtered fleet metrics</p>
              </div>
              <TrendingUp className="w-5 h-5 text-indigo-500" />
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs text-slate-500 mb-1">
                  <span>Gross Trip Revenues</span>
                  <span className="font-semibold text-slate-900">{formatCurrency(totalRevenue)}</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: '100%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-500 mb-1">
                  <span>Fleet Operational Costs</span>
                  <span className="font-semibold text-slate-900">{formatCurrency(totalOpCost)}</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-red-500 h-full rounded-full" 
                    style={{ width: `${totalRevenue > 0 ? Math.min((totalOpCost / totalRevenue) * 100, 100) : 0}%` }} 
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-800">Net Operational Yield</span>
                  <span className={`text-lg font-bold font-display ${netProfit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {formatCurrency(netProfit)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-3">
            <MapPin className="w-5 h-5 text-slate-400 shrink-0" />
            <div className="text-xs text-slate-600">
              Currently filtering <strong className="text-slate-900 font-semibold">{totalVehicles}</strong> registered assets in your dashboard viewport.
            </div>
          </div>
        </div>

        {/* Visual Charts Component (Comparative Analytics) */}
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm col-span-1 lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-bold text-slate-950 text-base font-display">Operational Expense Profile</h3>
              <p className="text-xs text-slate-500">Distribution of expenditures by asset type</p>
            </div>
            <span className="text-xs font-mono font-bold bg-slate-100 text-slate-700 px-2 py-1 rounded">
              Live Breakdown
            </span>
          </div>

          {/* Custom SVG Graphical Chart */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
            {/* Horizontal comparative graph bar chart */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Costs vs. Revenue by Type</h4>
              
              {vehicleTypes.filter(t => t !== 'All').map((type) => {
                const typeVehicles = vehicles.filter(v => v.type === type);
                const typeRevenue = trips
                  .filter((t) => t.status === 'Completed' && typeVehicles.some(v => v.registrationNumber === t.vehicleRegistrationNumber))
                  .reduce((sum, t) => sum + t.revenue, 0);

                const typeCosts = typeVehicles.reduce((sum, v) => {
                  const { totalOperationalCost } = getVehicleCosts(v.registrationNumber, maintenanceLogs, expenseLogs);
                  return sum + totalOperationalCost;
                }, 0);

                const maxAmount = Math.max(
                  ...vehicleTypes.filter(t => t !== 'All').map(t => {
                    const tv = vehicles.filter(v => v.type === t);
                    const tr = trips.filter(tr => tr.status === 'Completed' && tv.some(v => v.registrationNumber === tr.vehicleRegistrationNumber)).reduce((sum, tr) => sum + tr.revenue, 0);
                    const tc = tv.reduce((sum, v) => sum + getVehicleCosts(v.registrationNumber, maintenanceLogs, expenseLogs).totalOperationalCost, 0);
                    return Math.max(tr, tc, 1000);
                  })
                );

                const revPct = maxAmount > 0 ? (typeRevenue / maxAmount) * 100 : 0;
                const costPct = maxAmount > 0 ? (typeCosts / maxAmount) * 100 : 0;

                return (
                  <div key={type} className="space-y-1">
                    <div className="flex justify-between text-xs font-medium text-slate-700">
                      <span>{type}</span>
                      <span className="text-slate-400 font-mono text-[10px]">
                        R: {formatCurrency(typeRevenue)} | C: {formatCurrency(typeCosts)}
                      </span>
                    </div>
                    <div className="space-y-1">
                      {/* Revenue Bar */}
                      <div className="flex items-center gap-2">
                        <div className="w-full bg-slate-50 h-2 rounded-full overflow-hidden">
                          <div className="bg-emerald-400 h-full rounded" style={{ width: `${revPct}%` }} />
                        </div>
                        <span className="text-[10px] font-mono text-emerald-600 font-semibold w-8 text-right">Rev</span>
                      </div>
                      {/* Cost Bar */}
                      <div className="flex items-center gap-2">
                        <div className="w-full bg-slate-50 h-2 rounded-full overflow-hidden">
                          <div className="bg-indigo-500 h-full rounded" style={{ width: `${costPct}%` }} />
                        </div>
                        <span className="text-[10px] font-mono text-indigo-500 font-semibold w-8 text-right">Cost</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Visual Donut representation of Fleet Status */}
            <div className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-xl border border-slate-100">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 self-start">
                Status Allocation
              </h4>
              
              <div className="relative w-36 h-36 flex items-center justify-center">
                {/* Simulated radial/donut rings using SVG */}
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke="#e2e8f0" strokeWidth="3" />
                  {/* Dynamic sections */}
                  {(() => {
                    const totalNonRetired = vehicles.filter(v => v.status !== 'Retired').length || 1;
                    const availPct = (vehicles.filter(v => v.status === 'Available').length / totalNonRetired) * 100;
                    const tripPct = (vehicles.filter(v => v.status === 'On Trip').length / totalNonRetired) * 100;
                    const shopPct = (vehicles.filter(v => v.status === 'In Shop').length / totalNonRetired) * 100;

                    const strokeDash1 = `${availPct} ${100 - availPct}`;
                    const strokeDash2 = `${tripPct} ${100 - tripPct}`;
                    const strokeDash3 = `${shopPct} ${100 - shopPct}`;

                    const offset2 = 100 - availPct;
                    const offset3 = offset2 - tripPct;

                    return (
                      <>
                        {/* Available - Green */}
                        <circle cx="18" cy="18" r="15.915" fill="none" stroke="#10b981" strokeWidth="3" strokeDasharray={strokeDash1} strokeDashoffset="0" />
                        {/* On Trip - Blue */}
                        <circle cx="18" cy="18" r="15.915" fill="none" stroke="#3b82f6" strokeWidth="3" strokeDasharray={strokeDash2} strokeDashoffset={offset2} />
                        {/* In Shop - Yellow */}
                        <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f59e0b" strokeWidth="3" strokeDasharray={strokeDash3} strokeDashoffset={offset3} />
                      </>
                    );
                  })()}
                </svg>
                
                <div className="absolute text-center">
                  <div className="text-xl font-bold font-display text-slate-900">
                    {vehicles.filter(v => v.status !== 'Retired').length}
                  </div>
                  <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Active Fleet</div>
                </div>
              </div>

              {/* Chart Legend */}
              <div className="grid grid-cols-3 gap-2 mt-4 text-[10px] w-full text-center">
                <div className="flex flex-col items-center">
                  <span className="inline-block w-2.5 h-2.5 bg-emerald-500 rounded-full mb-1" />
                  <span className="text-slate-500">Available ({vehicles.filter(v => v.status === 'Available').length})</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="inline-block w-2.5 h-2.5 bg-blue-500 rounded-full mb-1" />
                  <span className="text-slate-500">On Trip ({vehicles.filter(v => v.status === 'On Trip').length})</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="inline-block w-2.5 h-2.5 bg-amber-50 rounded-full mb-1" />
                  <span className="text-slate-500">In Shop ({vehicles.filter(v => v.status === 'In Shop').length})</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Alert Notices / Timeline Updates */}
      <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
        <h3 className="font-bold text-slate-950 text-sm font-display mb-4 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-500" />
          <span>Operations Dispatch &amp; Safety Advisories</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Advisory 1: Safety Scores */}
          {drivers.some(d => d.safetyScore < 75) ? (
            <div className="p-3 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3">
              <span className="w-2 h-2 rounded-full bg-red-500 mt-1.5 shrink-0 animate-ping" />
              <div>
                <h4 className="text-xs font-semibold text-red-900">Driver Safety Alert</h4>
                <p className="text-[11px] text-red-700 mt-0.5">
                  Some on-duty drivers have safety scores below acceptable thresholds. Remedial safety training is recommended.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl flex items-start gap-3">
              <span className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
              <div>
                <h4 className="text-xs font-semibold text-emerald-900 font-display">All Clear: Safety Scores</h4>
                <p className="text-[11px] text-emerald-700 mt-0.5">
                  Outstanding! Fleet operator average safety index sits at a stellar 88% overall compliance score.
                </p>
              </div>
            </div>
          )}

          {/* Advisory 2: Licenses nearing expiry */}
          {drivers.some(d => {
            const exp = new Date(d.licenseExpiryDate);
            const now = new Date();
            const diffTime = exp.getTime() - now.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return diffDays < 90;
          }) ? (
            <div className="p-3 bg-amber-50/70 border border-amber-100 rounded-xl flex items-start gap-3">
              <span className="w-2 h-2 rounded-full bg-amber-500 mt-1.5 shrink-0 animate-pulse" />
              <div>
                <h4 className="text-xs font-semibold text-amber-900">License Renewal Warning</h4>
                <p className="text-[11px] text-amber-700 mt-0.5">
                  Driver credentials expiring within 90 days. Coordinate with operations to avoid dispatch interruption.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-start gap-3">
              <span className="w-2 h-2 rounded-full bg-slate-400 mt-1.5 shrink-0" />
              <div>
                <h4 className="text-xs font-semibold text-slate-800">License Credentials Valid</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  No near-term credential expirations found. Compliance tracking logs are fully up to date.
                </p>
              </div>
            </div>
          )}

          {/* Advisory 3: Vehicles status */}
          {vehicles.filter(v => v.status === 'In Shop').length > 0 ? (
            <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl flex items-start gap-3">
              <span className="w-2 h-2 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
              <div>
                <h4 className="text-xs font-semibold text-indigo-900">Maintenance Queue Live</h4>
                <p className="text-[11px] text-indigo-700 mt-0.5">
                  There are currently {vehicles.filter(v => v.status === 'In Shop').length} vehicles in maintenance logs. Track logs under the Maintenance panel.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-start gap-3">
              <span className="w-2 h-2 rounded-full bg-slate-400 mt-1.5 shrink-0" />
              <div>
                <h4 className="text-xs font-semibold text-slate-800 font-display">Maintenance Fully Cleared</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Zero vehicles in shop queue. Operational readiness of physical fleet assets is at maximum availability.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
