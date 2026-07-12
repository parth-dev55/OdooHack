import { Vehicle, Driver, Trip, MaintenanceLog, ExpenseLog } from './types';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Helper to format currency
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

// Calculate total maintenance and fuel cost for a vehicle
export function getVehicleCosts(
  vehicleReg: string,
  maintenanceLogs: MaintenanceLog[],
  expenseLogs: ExpenseLog[]
) {
  const fuelCost = expenseLogs
    .filter((log) => log.vehicleRegistrationNumber === vehicleReg && log.type === 'Fuel')
    .reduce((sum, log) => sum + log.cost, 0);

  const maintenanceCost = expenseLogs
    .filter((log) => log.vehicleRegistrationNumber === vehicleReg && log.type === 'Maintenance')
    .reduce((sum, log) => sum + log.cost, 0);

  // Add completed maintenance logs cost if not already counted as expense log (or count both)
  const directMaintCost = maintenanceLogs
    .filter((log) => log.vehicleRegistrationNumber === vehicleReg && log.completed)
    .reduce((sum, log) => sum + log.cost, 0);

  // Avoid double-counting if the user logs it in both places, or count them together as total operational cost
  const otherCost = expenseLogs
    .filter((log) => log.vehicleRegistrationNumber === vehicleReg && !['Fuel', 'Maintenance'].includes(log.type))
    .reduce((sum, log) => sum + log.cost, 0);

  const totalMaintenance = maintenanceCost + directMaintCost;
  const totalFuel = fuelCost;
  const totalOperationalCost = totalFuel + totalMaintenance + otherCost;

  return {
    fuelCost: totalFuel,
    maintenanceCost: totalMaintenance,
    otherCost,
    totalOperationalCost,
  };
}

// Calculate ROI for a vehicle
export function getVehicleROI(
  vehicle: Vehicle,
  trips: Trip[],
  maintenanceLogs: MaintenanceLog[],
  expenseLogs: ExpenseLog[]
): {
  revenue: number;
  fuel: number;
  maintenance: number;
  roi: number;
} {
  // Sum of revenue for Completed trips with this vehicle
  const revenue = trips
    .filter((t) => t.vehicleRegistrationNumber === vehicle.registrationNumber && t.status === 'Completed')
    .reduce((sum, t) => sum + t.revenue, 0);

  const { fuelCost, maintenanceCost } = getVehicleCosts(
    vehicle.registrationNumber,
    maintenanceLogs,
    expenseLogs
  );

  // Formula: ROI = (Revenue - (Maintenance + Fuel)) / Acquisition Cost
  const divisor = vehicle.acquisitionCost || 1;
  const roi = (revenue - (maintenanceCost + fuelCost)) / divisor;

  return {
    revenue,
    fuel: fuelCost,
    maintenance: maintenanceCost,
    roi,
  };
}

// Calculate fuel efficiency for a vehicle (Distance / Fuel)
export function getFuelEfficiency(
  vehicleReg: string,
  trips: Trip[],
  expenseLogs: ExpenseLog[]
): {
  totalDistance: number;
  totalLiters: number;
  efficiency: number | null; // km / L
} {
  const totalDistance = trips
    .filter((t) => t.vehicleRegistrationNumber === vehicleReg && t.status === 'Completed')
    .reduce((sum, t) => sum + t.plannedDistance, 0);

  const totalLiters = expenseLogs
    .filter((log) => log.vehicleRegistrationNumber === vehicleReg && log.type === 'Fuel' && log.liters)
    .reduce((sum, log) => sum + (log.liters || 0), 0);

  const efficiency = totalLiters > 0 ? totalDistance / totalLiters : null;

  return {
    totalDistance,
    totalLiters,
    efficiency,
  };
}

// Convert an array of objects to CSV content and download it
export function exportToCSV(data: any[], filename: string) {
  if (data.length === 0) return;
  const headers = Object.keys(data[0]);
  const csvRows = [];
  
  // Header row
  csvRows.push(headers.join(','));

  // Data rows
  for (const row of data) {
    const values = headers.map((header) => {
      const val = row[header];
      const escaped = ('' + val).replace(/"/g, '""');
      return `"${escaped}"`;
    });
    csvRows.push(values.join(','));
  }

  const csvContent = csvRows.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Convert an array of objects to a PDF Report
export function exportToPDF(data: any[], filename: string, title: string = 'Report') {
  if (data.length === 0) return;
  
  const doc = new jsPDF();
  
  // Header / Branding
  doc.setFontSize(20);
  doc.setTextColor(6, 182, 212); // Cyan brand color
  doc.text('TransitOps', 14, 22);
  
  doc.setFontSize(14);
  doc.setTextColor(30, 41, 59); // Slate-800
  doc.text(title, 14, 32);
  
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 40);

  const headers = Object.keys(data[0]);
  const rows = data.map(item => Object.values(item).map(val => String(val)));

  autoTable(doc, {
    startY: 45,
    head: [headers],
    body: rows,
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 3 },
    headStyles: { fillColor: [15, 23, 42], textColor: 255 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });

  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.text(
      `Page ${i} of ${pageCount}`,
      doc.internal.pageSize.width / 2,
      doc.internal.pageSize.height - 10,
      { align: 'center' }
    );
  }

  doc.save(filename);
}
