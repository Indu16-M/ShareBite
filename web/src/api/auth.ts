import api from './client'
import type { AuthTokens, User } from '../types'

export const authApi = {
  register: (data: {
    email: string
    password: string
    role: string
    full_name: string
    phone?: string
    city?: string
    state?: string
  }) => api.post<AuthTokens>('/auth/register', data),

  login: (email: string, password: string) =>
    api.post<AuthTokens>('/auth/login', { email, password }),

  me: () => api.get<User>('/auth/me'),

  changePassword: (current_password: string, new_password: string) =>
    api.put('/auth/change-password', { current_password, new_password }),

  refresh: (token: string) =>
    api.post<AuthTokens>('/auth/refresh', null, { params: { token } }),
}
