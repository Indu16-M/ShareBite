import api from './client'
import type { Notification } from '../types'

interface NotifListResponse {
  items: Notification[]
  unread_count: number
  total: number
}

export const notificationsApi = {
  getAll: () => api.get<NotifListResponse>('/notifications/'),
  markRead: (id: number) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
}
