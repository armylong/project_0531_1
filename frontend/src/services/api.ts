import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;

// 用户管理
export const userApi = {
  getList: (params?: any) => api.get('/users', { params }),
  getById: (id: number) => api.get(`/users/${id}`),
  create: (data: any) => api.post('/users', data),
  update: (id: number, data: any) => api.put(`/users/${id}`, data),
  delete: (id: number) => api.delete(`/users/${id}`),
};

// 车位管理
export const parkingSpaceApi = {
  getList: (params?: any) => api.get('/parking-spaces', { params }),
  getById: (id: number) => api.get(`/parking-spaces/${id}`),
  create: (data: any) => api.post('/parking-spaces', data),
  update: (id: number, data: any) => api.put(`/parking-spaces/${id}`, data),
  delete: (id: number) => api.delete(`/parking-spaces/${id}`),
};

// 充电桩管理
export const chargingPileApi = {
  getList: (params?: any) => api.get('/charging-piles', { params }),
  getById: (id: number) => api.get(`/charging-piles/${id}`),
  create: (data: any) => api.post('/charging-piles', data),
  update: (id: number, data: any) => api.put(`/charging-piles/${id}`, data),
  delete: (id: number) => api.delete(`/charging-piles/${id}`),
  getStats: () => api.get('/charging-piles/stats/overview'),
};

// 充电订单
export const chargingOrderApi = {
  getList: (params?: any) => api.get('/charging-orders', { params }),
  getById: (id: number) => api.get(`/charging-orders/${id}`),
  create: (data: any) => api.post('/charging-orders', data),
  complete: (id: number, data: any) => api.post(`/charging-orders/${id}/complete`, data),
  pay: (id: number, data: any) => api.post(`/charging-orders/${id}/pay`, data),
  update: (id: number, data: any) => api.put(`/charging-orders/${id}`, data),
  delete: (id: number) => api.delete(`/charging-orders/${id}`),
  getRevenueStats: (days?: number) => api.get('/charging-orders/stats/revenue', { params: { days } }),
};

// 故障上报
export const faultReportApi = {
  getList: (params?: any) => api.get('/fault-reports', { params }),
  getById: (id: number) => api.get(`/fault-reports/${id}`),
  create: (data: any) => api.post('/fault-reports', data),
  update: (id: number, data: any) => api.put(`/fault-reports/${id}`, data),
  resolve: (id: number, resolution: string) => api.post(`/fault-reports/${id}/resolve`, { resolution }),
  delete: (id: number) => api.delete(`/fault-reports/${id}`),
};

// 维修派单
export const maintenanceOrderApi = {
  getList: (params?: any) => api.get('/maintenance-orders', { params }),
  getById: (id: number) => api.get(`/maintenance-orders/${id}`),
  create: (data: any) => api.post('/maintenance-orders', data),
  update: (id: number, data: any) => api.put(`/maintenance-orders/${id}`, data),
  start: (id: number) => api.post(`/maintenance-orders/${id}/start`),
  complete: (id: number, data: any) => api.post(`/maintenance-orders/${id}/complete`, data),
  delete: (id: number) => api.delete(`/maintenance-orders/${id}`),
};

// 数据看板
export const dashboardApi = {
  getOverview: () => api.get('/dashboard/overview'),
  getOnlineRate: () => api.get('/dashboard/online-rate'),
  getRevenueTrend: () => api.get('/dashboard/revenue-trend'),
  getRecentOrders: () => api.get('/dashboard/recent-orders'),
  getRecentFaults: () => api.get('/dashboard/recent-faults'),
};
