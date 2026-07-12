import { Vehicle, Driver, Trip, MaintenanceLog, ExpenseLog, VehicleDocument } from './types';

export const INITIAL_VEHICLES: Vehicle[] = [
  {
    registrationNumber: 'TX-789-ABC',
    name: 'Freightliner Cascadia',
    type: 'Heavy Duty Truck',
    maxLoadCapacity: 18000,
    odometer: 142500,
    acquisitionCost: 135000,
    status: 'Available',
    region: 'North America',
  },
  {
    registrationNumber: 'CA-456-XYZ',
    name: 'Volvo VNL 860',
    type: 'Heavy Duty Truck',
    maxLoadCapacity: 17500,
    odometer: 98400,
    acquisitionCost: 142000,
    status: 'On Trip',
    region: 'North America',
  },
  {
    registrationNumber: 'NY-112-VAN',
    name: 'Ford Transit 350',
    type: 'Delivery Van',
    maxLoadCapacity: 1600,
    odometer: 45200,
    acquisitionCost: 48000,
    status: 'Available',
    region: 'East Coast',
  },
  {
    registrationNumber: 'FL-991-BOX',
    name: 'Isuzu NPR-HD',
    type: 'Box Truck',
    maxLoadCapacity: 6500,
    odometer: 78900,
    acquisitionCost: 65000,
    status: 'In Shop',
    region: 'East Coast',
  },
  {
    registrationNumber: 'TX-504-UTL',
    name: 'Chevrolet Express 2500',
    type: 'Utility Vehicle',
    maxLoadCapacity: 1200,
    odometer: 112000,
    acquisitionCost: 38000,
    status: 'Available',
    region: 'South',
  },
  {
    registrationNumber: 'WA-883-TRK',
    name: 'Peterbilt 579',
    type: 'Heavy Duty Truck',
    maxLoadCapacity: 19000,
    odometer: 215400,
    acquisitionCost: 150000,
    status: 'Retired',
    region: 'West Coast',
  }
];

export const INITIAL_DRIVERS: Driver[] = [
  {
    id: 'DRV-001',
    name: 'Sarah Connor',
    licenseNumber: 'DL-TX88902',
    licenseCategory: 'CDL Class A',
    licenseExpiryDate: '2028-04-15',
    contactNumber: '+1 (512) 555-0199',
    safetyScore: 98,
    status: 'Available',
  },
  {
    id: 'DRV-002',
    name: 'Marcus Wright',
    licenseNumber: 'DL-CA11204',
    licenseCategory: 'CDL Class A',
    licenseExpiryDate: '2027-09-22',
    contactNumber: '+1 (415) 555-0142',
    safetyScore: 85,
    status: 'On Trip',
  },
  {
    id: 'DRV-003',
    name: 'John Connor',
    licenseNumber: 'DL-NY77301',
    licenseCategory: 'Class C',
    licenseExpiryDate: '2026-12-05',
    contactNumber: '+1 (212) 555-0177',
    safetyScore: 92,
    status: 'Available',
  },
  {
    id: 'DRV-004',
    name: 'Ellen Ripley',
    licenseNumber: 'DL-WA30911',
    licenseCategory: 'CDL Class B',
    licenseExpiryDate: '2025-10-30', // Near expiry
    contactNumber: '+1 (206) 555-0210',
    safetyScore: 95,
    status: 'Off Duty',
  },
  {
    id: 'DRV-005',
    name: 'Kyle Reese',
    licenseNumber: 'DL-FL40019',
    licenseCategory: 'Class C',
    licenseExpiryDate: '2024-05-12', // Expired
    contactNumber: '+1 (305) 555-0118',
    safetyScore: 68,
    status: 'Suspended',
  }
];

export const INITIAL_TRIPS: Trip[] = [
  {
    id: 'TRP-1001',
    source: 'Austin, TX',
    destination: 'Dallas, TX',
    vehicleRegistrationNumber: 'TX-789-ABC',
    driverId: 'DRV-001',
    cargoWeight: 12000,
    plannedDistance: 320,
    status: 'Completed',
    revenue: 1200,
    createdAt: '2026-07-01T08:00:00Z',
    dispatchedAt: '2026-07-01T09:00:00Z',
    completedAt: '2026-07-01T14:30:00Z'
  },
  {
    id: 'TRP-1002',
    source: 'Los Angeles, CA',
    destination: 'Phoenix, AZ',
    vehicleRegistrationNumber: 'CA-456-XYZ',
    driverId: 'DRV-002',
    cargoWeight: 15000,
    plannedDistance: 600,
    status: 'Dispatched',
    revenue: 2400,
    createdAt: '2026-07-11T06:00:00Z',
    dispatchedAt: '2026-07-11T07:15:00Z'
  },
  {
    id: 'TRP-1003',
    source: 'New York, NY',
    destination: 'Boston, MA',
    vehicleRegistrationNumber: 'NY-112-VAN',
    driverId: 'DRV-003',
    cargoWeight: 800,
    plannedDistance: 350,
    status: 'Draft',
    revenue: 650,
    createdAt: '2026-07-11T12:00:00Z'
  }
];

export const INITIAL_MAINTENANCE: MaintenanceLog[] = [
  {
    id: 'MNT-501',
    vehicleRegistrationNumber: 'FL-991-BOX',
    startDate: '2026-07-10',
    description: 'Transmission fluid replacement and brake calibration',
    cost: 850,
    completed: false,
    loggedBy: 'John Connor'
  },
  {
    id: 'MNT-502',
    vehicleRegistrationNumber: 'TX-789-ABC',
    startDate: '2026-06-15',
    endDate: '2026-06-16',
    description: 'Routine 100k oil change and tire rotation',
    cost: 320,
    completed: true,
    loggedBy: 'Sarah Connor'
  },
  {
    id: 'MNT-503',
    vehicleRegistrationNumber: 'WA-883-TRK',
    startDate: '2025-11-12',
    endDate: '2025-11-14',
    description: 'Engine overhaul',
    cost: 4500,
    completed: true,
    loggedBy: 'Sarah Connor'
  }
];

export const INITIAL_DOCUMENTS: VehicleDocument[] = [
  {
    id: 'DOC-101',
    vehicleId: 'TX-789-ABC',
    documentType: 'Registration',
    documentName: 'TX_Reg_2026.pdf',
    fileUrl: '#',
    expiryDate: '2027-01-15',
    uploadedBy: 'Admin',
    createdAt: '2026-01-10T10:00:00Z',
    status: 'Valid'
  },
  {
    id: 'DOC-102',
    vehicleId: 'TX-789-ABC',
    documentType: 'Insurance',
    documentName: 'TX_Ins_AllState.pdf',
    fileUrl: '#',
    expiryDate: '2026-08-01',
    uploadedBy: 'Admin',
    createdAt: '2025-08-01T10:00:00Z',
    status: 'Expiring Soon'
  },
  {
    id: 'DOC-103',
    vehicleId: 'CA-456-XYZ',
    documentType: 'Permit',
    documentName: 'CA_Interstate_Permit.pdf',
    fileUrl: '#',
    expiryDate: '2026-05-10',
    uploadedBy: 'Admin',
    createdAt: '2025-05-10T10:00:00Z',
    status: 'Expired'
  }
];

export const INITIAL_EXPENSES: ExpenseLog[] = [
  {
    id: 'EXP-801',
    vehicleRegistrationNumber: 'TX-789-ABC',
    date: '2026-07-01',
    type: 'Fuel',
    liters: 120,
    cost: 180,
    notes: 'Filled up at Austin Pilot Center'
  },
  {
    id: 'EXP-802',
    vehicleRegistrationNumber: 'TX-789-ABC',
    date: '2026-07-01',
    type: 'Toll',
    cost: 45,
    notes: 'I-35 Express Lane Tolls'
  },
  {
    id: 'EXP-803',
    vehicleRegistrationNumber: 'CA-456-XYZ',
    date: '2026-07-11',
    type: 'Fuel',
    liters: 210,
    cost: 315,
    notes: 'Full tank - LA West Chevron'
  },
  {
    id: 'EXP-804',
    vehicleRegistrationNumber: 'FL-991-BOX',
    date: '2026-07-10',
    type: 'Maintenance',
    cost: 850,
    notes: 'Brake parts and labor deposit'
  }
];
