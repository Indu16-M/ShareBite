import api from './client'
import type { AdminStats } from '../types'

export const adminApi = {
  getStats: () => api.get<AdminStats>('/admin/stats'),
  getUsers: (params?: { page?: number; role?: string; search?: string; is_active?: boolean }) =>
    api.get('/admin/users', { params }),
  toggleUserActive: (userId: number) => api.put(`/users/${userId}/toggle-active`),
  getReports: (status?: string) => api.get('/admin/reports', { params: { status } }),
  resolveReport: (id: number, notes?: string) =>
    api.put(`/admin/reports/${id}/resolve`, null, { params: { resolution_notes: notes } }),
  getAuditLogs: (page?: number) => api.get('/admin/audit-logs', { params: { page } }),
  getDonationsByCategory: () => api.get('/admin/analytics/donations-by-category'),
  getDonationsTrend: () => api.get('/admin/analytics/donations-trend'),
}
