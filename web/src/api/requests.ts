import api from './client'
import type { FoodRequest, PaginatedResponse } from '../types'

export const requestsApi = {
  createRequest: (data: {
    donation_id: number
    quantity_requested: number
    notes?: string
    org_id?: number
  }) => api.post<FoodRequest>('/requests/', data),

  getMyRequests: (params?: { page?: number; status?: string }) =>
    api.get<PaginatedResponse<FoodRequest>>('/requests/my', { params }),

  getIncomingRequests: (params?: { page?: number; status?: string }) =>
    api.get<PaginatedResponse<FoodRequest>>('/requests/incoming', { params }),

  getRequest: (id: number) => api.get<FoodRequest>(`/requests/${id}`),

  approveRequest: (id: number) => api.put<FoodRequest>(`/requests/${id}/approve`),

  rejectRequest: (id: number, reason?: string) =>
    api.put<FoodRequest>(`/requests/${id}/reject`, null, {
      params: { rejection_reason: reason },
    }),

  cancelRequest: (id: number) => api.put(`/requests/${id}/cancel`),
}
