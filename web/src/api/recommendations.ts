import api from './client'

export const recommendationsApi = {
  getRecommendations: (params?: {
    top_n?: number
    category_id?: number
    is_vegetarian?: boolean
  }) => api.get('/recommendations/', { params }),
}
