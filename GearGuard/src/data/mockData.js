// 1. Users (Technicians & Managers)
export const users = [
  { id: 101, name: 'John Doe', role: 'Technician', teamId: 201, avatar: 'https://ui-avatars.com/api/?name=John+Doe&background=random' },
  { id: 102, name: 'Jane Smith', role: 'Technician', teamId: 202, avatar: 'https://ui-avatars.com/api/?name=Jane+Smith&background=random' },
  { id: 103, name: 'Mike Ross', role: 'Manager', teamId: null, avatar: 'https://ui-avatars.com/api/?name=Mike+Ross&background=random' },
];

// 2. Maintenance Teams
export const teams = [
  { id: 201, name: 'Mechanics' },
  { id: 202, name: 'Electricians' },
  { id: 203, name: 'IT Support' },
  { id: 204, name: 'HVAC' },
];

// 3. Equipment (Assets)
export const equipmentData = [
  {
    id: 1,
    name: 'Machine A1',
    serial: 'SN-001',
    type: 'Manufacturing',
    status: 'Operational',
    teamId: 201, // Default to Mechanics
    location: 'Floor 1',
    department: 'Production',
    assignedTo: 'John Doe'
  },
  {
    id: 2,
    name: 'Forklift F5',
    serial: 'SN-002',
    type: 'Vehicle',
    status: 'In Maintenance',
    teamId: 201, // Mechanics
    location: 'Warehouse',
    department: 'Logistics',
    assignedTo: 'Jane Smith'
  },
  {
    id: 3,
    name: 'Server Rack 2',
    serial: 'SN-003',
    type: 'IT Infrastructure',
    status: 'Critical',
    teamId: 203, // IT Support
    location: 'Server Room',
    department: 'IT',
    assignedTo: 'Mike Ross'
  },
  {
    id: 4,
    name: 'Office AC',
    serial: 'SN-004',
    type: 'HVAC',
    status: 'Operational',
    teamId: 204, // HVAC
    location: 'Office 204',
    department: 'Facilities',
    assignedTo: null
  },
];

// 4. Maintenance Requests (Transactional)
export const initialRequests = [
  {
    id: 'REQ-001',
    title: 'Conveyor Belt Jam',
    description: 'Belt is stuck on roller 4.',
    equipmentId: 1,
    teamId: 201,
    status: 'In Progress',
    priority: 'High',
    type: 'Corrective',
    assigneeId: 101,
    dueDate: new Date(new Date().setDate(new Date().getDate() + 2)).toISOString()
  },
  {
    id: 'REQ-002',
    title: 'Server Overheating',
    description: 'Temp exceeding 80C.',
    equipmentId: 3,
    teamId: 203,
    status: 'New',
    priority: 'Critical',
    type: 'Corrective',
    assigneeId: null,
    dueDate: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString()
  },
  {
    id: 'REQ-003',
    title: 'Forklift Battery Check',
    description: 'Routine monthly check.',
    equipmentId: 2,
    teamId: 201,
    status: 'Repaired',
    priority: 'Low',
    type: 'Preventive',
    assigneeId: 101,
    dueDate: new Date(new Date().setDate(new Date().getDate() + 5)).toISOString()
  },
];

export const statsData = [
  { label: 'Total Requests', value: 124, change: '+12%', icon: 'FileText', color: 'primary' },
  { label: 'In Progress', value: 42, change: '-5%', icon: 'Clock', color: 'warning' },
  { label: 'Repaired', value: 78, change: '+18%', icon: 'CheckCircle', color: 'success' },
  { label: 'Critical Issues', value: 4, change: '+2%', icon: 'AlertTriangle', color: 'danger' },
];

export const requestsPerMonth = [
  { name: 'Jan', requests: 65, completed: 40 },
  { name: 'Feb', requests: 59, completed: 50 },
  { name: 'Mar', requests: 80, completed: 70 },
  { name: 'Apr', requests: 81, completed: 60 },
  { name: 'May', requests: 56, completed: 50 },
  { name: 'Jun', requests: 95, completed: 85 },
  { name: 'Jul', requests: 120, completed: 100 },
];

export const requestsByTeam = [
  { name: 'Mechanics', value: 40, color: '#6366f1' },
  { name: 'Electricians', value: 30, color: '#0ea5e9' },
  { name: 'IT Support', value: 20, color: '#10b981' },
  { name: 'HVAC', value: 10, color: '#f59e0b' },
];

export const recentRequests = [];