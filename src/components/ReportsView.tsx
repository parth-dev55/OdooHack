import React from 'react';
import { 
  FileText, 
  Download, 
  Gauge, 
  Coins, 
  Percent, 
  Fuel, 
  TrendingUp, 
  Award, 
  BarChart4,
  AlertCircle
} from 'lucide-react';
import { Vehicle, Trip, MaintenanceLog, ExpenseLog, User } from '../types';
import { formatCurrency, getVehicleCosts, getVehicleROI, getFuelEfficiency, exportToCSV, exportToPDF } from '../utils';

interface ReportsViewProps {
  vehicles: Vehicle[];
  trips: Trip[];
  maintenanceLogs: MaintenanceLog[];
  expenseLogs: ExpenseLog[];
  user: User;
}

export default function ReportsView({
  vehicles,
  trips,
  maintenanceLogs,
  expenseLogs,
  user,
}: ReportsViewProps) {
  // Compute analytics for each active vehicle (ignoring retired if we want, or listing them all)
  const reportData = vehicles.map((v) => {
    const { totalOperationalCost, fuelCost, maintenanceCost } = getVehicleCosts(v.registrationNumber, maintenanceLogs, expenseLogs);
    const roiCalc = getVehicleROI(v, trips, maintenanceLogs, expenseLogs);
    const fuelCalc = getFuelEfficiency(v.registrationNumber, trips, expenseLogs);

    return {
      registrationNumber: v.registrationNumber,
      name: v.name,
      type: v.type,
      acquisitionCost: v.acquisitionCost,
      status: v.status,
      completedDistance: fuelCalc.totalDistance,
      fuelUsedLiters: fuelCalc.totalLiters,
      fuelEfficiency: fuelCalc.efficiency, // km/L
      revenue: roiCalc.revenue,
      operationalCost: totalOperationalCost,
      roiPercentage: roiCalc.roi * 100,
    };
  });

  // Global KPIs
  const totalCompletedRevenues = trips
    .filter((t) => t.status === 'Completed')
    .reduce((sum, t) => sum + t.revenue, 0);

  const totalOpCosts = vehicles.reduce((sum, v) => {
    return sum + getVehicleCosts(v.registrationNumber, maintenanceLogs, expenseLogs).totalOperationalCost;
  }, 0);

  const averageROI = vehicles.length > 0
    ? reportData.reduce((sum, r) => sum + r.roiPercentage, 0) / vehicles.length
    : 0;

  const totalLitersFilled = expenseLogs
    .filter((e) => e.type === 'Fuel' && e.liters)
    .reduce((sum, e) => sum + (e.liters || 0), 0);

  const totalDistanceCovered = trips
    .filter((t) => t.status === 'Completed')
    .reduce((sum, t) => sum + t.plannedDistance, 0);

  const globalFuelEfficiency = totalLitersFilled > 0
    ? totalDistanceCovered / totalLitersFilled
    : 0;

  // CSV Exporter Action
  const handleExportCSV = () => {
    const formattedRows = reportData.map((r) => ({
      'Registration ID': r.registrationNumber,
      'Vehicle Model': r.name,
      'Vehicle Type': r.type,
      'Status': r.status,
      'Acquisition Cost ($)': r.acquisitionCost,
      'Total Distance (km)': r.completedDistance,
      'Fuel Consumption (L)': r.fuelUsedLiters,
      'Fuel Efficiency (km/L)': r.fuelEfficiency ? r.fuelEfficiency.toFixed(2) : 'N/A',
      'Completed Revenue ($)': r.revenue,
      'Total Operational Cost ($)': r.operationalCost,
      'Return on Investment (ROI %)': r.roiPercentage.toFixed(2),
    }));

    exportToCSV(formattedRows, `TransitOps_Fleet_Report_${new Date().toISOString().split('T')[0]}.csv`);
  };

  // PDF Exporter Action
  const handleExportPDF = () => {
    const formattedRows = reportData.map((r) => ({
      'Reg ID': r.registrationNumber,
      'Vehicle': r.name,
      'Type': r.type,
      'Status': r.status,
      'Cost': `$${r.acquisitionCost}`,
      'Distance': `${r.completedDistance} km`,
      'Efficiency': r.fuelEfficiency ? `${r.fuelEfficiency.toFixed(2)} km/L` : 'N/A',
      'Revenue': `$${r.revenue}`,
      'Op Cost': `$${r.operationalCost}`,
      'ROI': `${r.roiPercentage.toFixed(2)}%`,
    }));

    exportToPDF(formattedRows, `TransitOps_Fleet_Report_${new Date().toISOString().split('T')[0]}.pdf`, 'Fleet Performance Analytics Report');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header and Download controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <BarChart4 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 font-display">Performance Analytics &amp; Reports</h2>
            <p className="text-xs text-slate-500">Review lifecycle efficiency logs, calculate return on physical assets, and download compliance datasets</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>CSV</span>
          </button>
          <button
            onClick={handleExportPDF}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm hover:shadow transition-all cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            <span>Export PDF Report</span>
          </button>
        </div>
      </div>

      {/* Global Highlights bento grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Gross profit margin */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-2">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Global Net Operational Yield</span>
          <p className="text-2xl font-bold font-display text-emerald-600">
            {formatCurrency(totalCompletedRevenues - totalOpCosts)}
          </p>
          <p className="text-[10px] text-slate-400 font-semibold font-mono">
            Rev: {formatCurrency(totalCompletedRevenues)} | Op: {formatCurrency(totalOpCosts)}
          </p>
        </div>

        {/* Global Average ROI */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-2">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Average Asset ROI (%)</span>
          <p className={`text-2xl font-bold font-display ${averageROI >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            {averageROI.toFixed(1)}%
          </p>
          <p className="text-[10px] text-slate-400 font-semibold font-mono">Based on acquisition costs</p>
        </div>

        {/* Global Fleet Mileage */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-2">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Fleet Distance</span>
          <p className="text-2xl font-bold font-display text-slate-900">
            {totalDistanceCovered.toLocaleString()} km
          </p>
          <p className="text-[10px] text-slate-400 font-semibold font-mono">Completed deliveries</p>
        </div>

        {/* Global fuel average efficiency */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-2">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Average Fuel Efficiency</span>
          <p className="text-2xl font-bold font-display text-indigo-600">
            {globalFuelEfficiency > 0 ? `${globalFuelEfficiency.toFixed(2)} km/L` : 'N/A'}
          </p>
          <p className="text-[10px] text-slate-400 font-semibold font-mono">
            {totalLitersFilled.toLocaleString()} L total consumption
          </p>
        </div>
      </div>

      {/* Visual Rankings Bento Grid Column */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* ROI rankings chart */}
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm space-y-4 lg:col-span-1">
          <div>
            <h3 className="font-bold text-slate-900 text-sm font-display flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-500" />
              <span>Asset Yield Rankings</span>
            </h3>
            <p className="text-[10px] text-slate-400 font-semibold">Ranking registered vehicles by calculated ROI</p>
          </div>

          <div className="space-y-3.5">
            {[...reportData].sort((a, b) => b.roiPercentage - a.roiPercentage).map((item, index) => {
              // Calculate percent fill
              const maxRoi = Math.max(...reportData.map(r => Math.abs(r.roiPercentage)), 50);
              const barPercent = Math.min(Math.max((Math.abs(item.roiPercentage) / maxRoi) * 100, 5), 100);

              return (
                <div key={item.registrationNumber} className="space-y-1 text-xs">
                  <div className="flex items-center justify-between font-semibold">
                    <span className="text-slate-700 truncate max-w-[150px]">
                      {index + 1}. {item.name}
                    </span>
                    <span className={`font-mono text-[10px] font-bold ${item.roiPercentage >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                      {item.roiPercentage.toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${item.roiPercentage >= 0 ? 'bg-emerald-500' : 'bg-red-500'}`}
                      style={{ width: `${barPercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Detailed Analytics Ledger */}
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm lg:col-span-2 space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-sm font-display">Performance Audit Ledger</h3>
            <p className="text-xs text-slate-500">Comprehensive mechanical, distance, and financial yields by registered ID</p>
          </div>

          <div className="overflow-x-auto border border-slate-100 rounded-lg">
            <table className="w-full text-xs text-left text-slate-600">
              <thead className="text-[10px] text-slate-400 uppercase tracking-wider bg-slate-50 border-b border-slate-100 font-bold">
                <tr>
                  <th className="px-4 py-3">Vehicle details</th>
                  <th className="px-4 py-3">Acquisition Cost</th>
                  <th className="px-4 py-3">Total Distance</th>
                  <th className="px-4 py-3">Fuel efficiency</th>
                  <th className="px-4 py-3">Revenues</th>
                  <th className="px-4 py-3">Total Expenses</th>
                  <th className="px-4 py-3 text-right">Computed ROI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-semibold text-slate-800">
                {reportData.map((row) => (
                  <tr key={row.registrationNumber} className="hover:bg-slate-50/50">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-bold text-slate-900">{row.name}</p>
                        <span className="font-mono text-[10px] text-slate-400">{row.registrationNumber}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono">{formatCurrency(row.acquisitionCost)}</td>
                    <td className="px-4 py-3 font-mono">{row.completedDistance.toLocaleString()} km</td>
                    <td className="px-4 py-3">
                      {row.fuelEfficiency ? (
                        <span className="font-semibold text-indigo-600 font-mono">
                          {row.fuelEfficiency.toFixed(2)} km/L
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">No fuel logs</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-emerald-600 font-bold font-mono">{formatCurrency(row.revenue)}</td>
                    <td className="px-4 py-3 text-red-600 font-mono">{formatCurrency(row.operationalCost)}</td>
                    <td className="px-4 py-3 text-right">
                      <span className={`inline-block px-2 py-0.5 rounded-full font-mono font-bold border text-[10px] ${
                        row.roiPercentage >= 0 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                          : 'bg-red-50 text-red-600 border-red-100'
                      }`}>
                        {row.roiPercentage.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
