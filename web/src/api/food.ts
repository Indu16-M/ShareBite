import api from './client'
import type { FoodDonation, FoodCategory, PaginatedResponse } from '../types'

export const foodApi = {
  getCategories: () => api.get<FoodCategory[]>('/food/categories'),

  getDonations: (params?: {
    page?: number
    page_size?: number
    category_id?: number
    is_vegetarian?: boolean
    status?: string
    search?: string
    lat?: number
    lng?: number
    radius_km?: number
  }) => api.get<PaginatedResponse<FoodDonation>>('/food/donations', { params }),

  getMyDonations: (params?: { page?: number; status?: string }) =>
    api.get<PaginatedResponse<FoodDonation>>('/food/donations/my', { params }),

  getDonation: (id: number) => api.get<FoodDonation>(`/food/donations/${id}`),

  createDonation: (data: {
    category_id: number
    title: string
    description?: string
    quantity: number
    quantity_unit: string
    is_vegetarian: boolean
    prepared_at: string
    collection_deadline: string
    pickup_address: string
    pickup_lat?: number
    pickup_lng?: number
    storage_info?: string
    allergens?: string
    handling_instructions?: string
  }) => api.post<FoodDonation>('/food/donations', data),

  updateDonation: (id: number, data: Partial<FoodDonation>) =>
    api.put<FoodDonation>(`/food/donations/${id}`, data),

  cancelDonation: (id: number) => api.delete(`/food/donations/${id}`),

  uploadImage: (id: number, file: File) => {
    const form = new FormData()
    form.append('file', file)
    return api.post(`/food/donations/${id}/image`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}
