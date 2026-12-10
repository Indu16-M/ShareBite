export type UserRole = 'donor' | 'recipient' | 'ngo' | 'volunteer' | 'admin'

export interface UserProfile {
  id: number
  user_id: number
  full_name: string
  phone?: string
  avatar_url?: string
  address?: string
  latitude?: number
  longitude?: number
  city?: string
  state?: string
  country?: string
}

export interface User {
  id: number
  email: string
  role: UserRole
  is_active: boolean
  is_verified: boolean
  created_at: string
  profile?: UserProfile
}

export interface AuthTokens {
  access_token: string
  refresh_token: string
  token_type: string
  user: User
}

export interface FoodCategory {
  id: number
  name: string
  description?: string
  icon: string
  is_active: boolean
}

export type DonationStatus =
  | 'available'
  | 'requested'
  | 'approved'
  | 'rejected'
  | 'assigned'
  | 'pickup_in_progress'
  | 'collected'
  | 'delivered'
  | 'completed'
  | 'expired'
  | 'cancelled'

export interface FoodDonation {
  id: number
  donor_id: number
  category_id: number
  title: string
  description?: string
  food_image_url?: string
  quantity: number
  quantity_unit: string
  is_vegetarian: boolean
  status: DonationStatus
  prepared_at: string
  collection_deadline: string
  pickup_address: string
  pickup_lat?: number
  pickup_lng?: number
  storage_info?: string
  allergens?: string
  handling_instructions?: string
  is_expired: boolean
  created_at: string
  updated_at?: string
  category?: FoodCategory
  donor?: User
}

export type RequestStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'cancelled'
  | 'collected'
  | 'completed'

export interface FoodRequest {
  id: number
  donation_id: number
  requester_id: number
  org_id?: number
  status: RequestStatus
  notes?: string
  quantity_requested: number
  requested_at: string
  approved_at?: string
  rejected_at?: string
  rejection_reason?: string
  created_at: string
  updated_at?: string
  donation?: FoodDonation
  requester?: User
}

export interface Notification {
  id: number
  user_id: number
  title: string
  message: string
  type: string
  reference_type?: string
  reference_id?: number
  is_read: boolean
  created_at: string
}

export interface Organization {
  id: number
  user_id: number
  org_name: string
  org_type?: string
  registration_number?: string
  document_url?: string
  description?: string
  address?: string
  latitude?: number
  longitude?: number
  contact_email?: string
  contact_phone?: string
  status: 'pending' | 'approved' | 'rejected' | 'suspended'
  verified_at?: string
  created_at: string
}

export interface Recommendation {
  donation_id: number
  score: number
  location_score: number
  category_score: number
  quantity_score: number
  deadline_score: number
  requirement_score: number
  explanation: string
  donation: FoodDonation
}

export interface AdminStats {
  total_users: number
  total_donors: number
  total_recipients: number
  total_ngos: number
  total_volunteers: number
  total_donations: number
  available_donations: number
  completed_donations: number
  total_requests: number
  pending_requests: number
  approved_ngos: number
  pending_ngos: number
  total_deliveries: number
  open_reports: number
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  page_size: number
  pages: number
}
