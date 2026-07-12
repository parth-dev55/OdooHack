export type UserRole = 'Fleet Manager' | 'Driver' | 'Safety Officer' | 'Financial Analyst' | 'Admin' | 'Dispatcher' | 'Operator';

export interface User {
  email: string;
  name: string;
  role: UserRole;
  region?: string;
}

export type VehicleStatus = 'Available' | 'On Trip' | 'In Shop' | 'Retired';
export type VehicleType = 'Heavy Duty Truck' | 'Box Truck' | 'Delivery Van' | 'Utility Vehicle';

export interface Vehicle {
  registrationNumber: string; // Unique
  name: string;
  type: VehicleType;
  maxLoadCapacity: number; // in kg
  odometer: number; // in km
  acquisitionCost: number; // in USD
  status: VehicleStatus;
  region: string; // Region filter
}

export type DriverStatus = 'Available' | 'On Trip' | 'Off Duty' | 'Suspended';

export interface Driver {
  id: string;
  name: string;
  licenseNumber: string;
  licenseCategory: string;
  licenseExpiryDate: string; // YYYY-MM-DD
  contactNumber: string;
  safetyScore: number; // 0 to 100
  status: DriverStatus;
}

export type DocumentStatus = 'Valid' | 'Expiring Soon' | 'Expired';

export interface VehicleDocument {
  id: string;
  vehicleId: string;
  documentType: 'Registration' | 'Insurance' | 'Pollution' | 'Fitness' | 'Road Tax' | 'Permit';
  documentName: string;
  fileUrl: string;
  expiryDate: string;
  uploadedBy: string;
  createdAt: string;
  status: DocumentStatus;
}

export type TripStatus = 'Draft' | 'Dispatched' | 'Completed' | 'Cancelled';

export interface Trip {
  id: string;
  source: string;
  destination: string;
  vehicleRegistrationNumber: string;
  driverId: string;
  cargoWeight: number; // in kg
  plannedDistance: number; // in km
  status: TripStatus;
  revenue: number; // in USD
  createdAt: string;
  dispatchedAt?: string;
  completedAt?: string;
}

export interface MaintenanceLog {
  id: string;
  vehicleRegistrationNumber: string;
  startDate: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
  description: string;
  cost: number; // in USD
  completed: boolean;
  loggedBy: string;
}

export type ExpenseType = 'Fuel' | 'Toll' | 'Maintenance' | 'Other';

export interface ExpenseLog {
  id: string;
  vehicleRegistrationNumber: string;
  date: string; // YYYY-MM-DD
  type: ExpenseType;
  liters?: number; // Only for Fuel type
  cost: number; // in USD
  notes?: string;
}
