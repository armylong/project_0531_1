// 用户
export interface User {
  id: number;
  username: string;
  name: string;
  phone?: string;
  email?: string;
  role: 'ADMIN' | 'OPERATOR' | 'MAINTENANCE' | 'USER';
  status: 'ACTIVE' | 'INACTIVE' | 'BANNED';
  createdAt: string;
  updatedAt: string;
}

// 车位
export interface ParkingSpace {
  id: number;
  code: string;
  location: string;
  floor?: string;
  area?: string;
  status: 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'DISABLED';
  chargingPiles?: ChargingPile[];
  createdAt: string;
  updatedAt: string;
}

// 充电桩
export interface ChargingPile {
  id: number;
  code: string;
  name: string;
  type: 'AC_SLOW' | 'AC_FAST' | 'DC_FAST' | 'SUPER_FAST';
  power: number;
  voltage: number;
  current: number;
  status: 'AVAILABLE' | 'CHARGING' | 'FAULT' | 'OFFLINE' | 'MAINTENANCE';
  isOnline: boolean;
  lastOnlineAt?: string;
  totalChargingTime: number;
  totalEnergy: number;
  totalIncome: number;
  parkingSpaceId: number;
  parkingSpace?: ParkingSpace;
  createdAt: string;
  updatedAt: string;
}

// 充电订单
export interface ChargingOrder {
  id: number;
  orderNo: string;
  userId: number;
  user?: User;
  pileId: number;
  pile?: ChargingPile;
  startTime: string;
  endTime?: string;
  duration?: number;
  energyConsumed?: number;
  startMeter?: number;
  endMeter?: number;
  pricePerKwh: number;
  totalAmount?: number;
  status: 'PENDING' | 'CHARGING' | 'COMPLETED' | 'CANCELLED';
  paymentStatus: 'UNPAID' | 'PAID' | 'REFUNDED';
  paymentMethod?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

// 故障上报
export interface FaultReport {
  id: number;
  reportNo: string;
  pileId: number;
  pile?: ChargingPile;
  reporterId?: number;
  reporter?: User;
  faultType: 'HARDWARE' | 'SOFTWARE' | 'NETWORK' | 'POWER' | 'OTHER';
  description: string;
  images?: string;
  status: 'PENDING' | 'ASSIGNED' | 'PROCESSING' | 'RESOLVED' | 'CLOSED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  reportedAt: string;
  resolvedAt?: string;
  resolution?: string;
  maintenanceOrder?: MaintenanceOrder;
}

// 维修派单
export interface MaintenanceOrder {
  id: number;
  orderNo: string;
  pileId: number;
  pile?: ChargingPile;
  faultReportId?: number;
  faultReport?: FaultReport;
  assignee?: string;
  description: string;
  status: 'PENDING' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  scheduledAt?: string;
  startedAt?: string;
  completedAt?: string;
  cost?: number;
  materials?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// 分页响应
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
