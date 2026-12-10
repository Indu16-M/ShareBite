import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Filter, SlidersHorizontal, MapPin } from 'lucide-react'
import toast from 'react-hot-toast'
import Navbar from '../../components/layout/Navbar'
import Footer from '../../components/layout/Footer'
import FoodCard from '../../components/food/FoodCard'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import EmptyState from '../../components/ui/EmptyState'
import { foodApi } from '../../api/food'
import { requestsApi } from '../../api/requests'
import { useAuth } from '../../context/AuthContext'
import type { FoodDonation, FoodCategory } from '../../types'

export default function FoodListingPage() {
  const { isAuthenticated, user } = useAuth()
  const navigate = useNavigate()
  const [donations, setDonations] = useState<FoodDonation[]>([])
  const [categories, setCategories] = useState<FoodCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState<number | undefined>()
  const [isVeg, setIsVeg] = useState<boolean | undefined>()
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)

  useEffect(() => {
    foodApi.getCategories().then(r => setCategories(r.data))
  }, [])

  useEffect(() => {
    setLoading(true)
    foodApi.getDonations({ page, page_size: 12, search, category_id: categoryId, is_vegetarian: isVeg })
      .then(r => {
        setDonations(r.data.items)
        setTotalPages(r.data.pages)
        setTotal(r.data.total)
      })
      .finally(() => setLoading(false))
  }, [page, search, categoryId, isVeg])

  const handleRequest = async (donationId: number) => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    if (user?.role !== 'recipient' && user?.role !== 'ngo') {
      toast.error('Only recipients or NGOs can request food')
      return
    }
    try {
      await requestsApi.createRequest({ donation_id: donationId, quantity_requested: 1 })
      toast.success('Food request submitted!')
      // Refresh
      foodApi.getDonations({ page, page_size: 12, search, category_id: categoryId, is_vegetarian: isVeg })
        .then(r => setDonations(r.data.items))
    } catch {}
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 bg-bg">
        {/* Header */}
        <div className="bg-primary text-white py-10 px-4">
          <div className="max-w-6xl mx-auto">
            <h1 className="text-3xl font-bold mb-2">Available Food Donations</h1>
            <p className="text-white/80">Browse {total} food donations near you</p>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 py-8">
          {/* Filters */}
          <div className="bg-white rounded-xl p-4 mb-6 shadow-sm border border-gray-100">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  value={search}
                  onChange={e => { setSearch(e.target.value); setPage(1) }}
                  placeholder="Search food donations..."
                  className="input-field pl-10"
                  data-testid="search-input"
                />
              </div>
              <select
                value={categoryId || ''}
                onChange={e => { setCategoryId(e.target.value ? Number(e.target.value) : undefined); setPage(1) }}
                className="input-field md:w-48"
                data-testid="category-filter"
              >
                <option value="">All Categories</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                ))}
              </select>
              <select
                value={isVeg === undefined ? '' : String(isVeg)}
                onChange={e => { setIsVeg(e.target.value === '' ? undefined : e.target.value === 'true'); setPage(1) }}
                className="input-field md:w-40"
                data-testid="veg-filter"
              >
                <option value="">All Types</option>
                <option value="true">🌿 Vegetarian</option>
                <option value="false">🍗 Non-Veg</option>
              </select>
            </div>
          </div>

          {/* Results */}
          {loading ? (
            <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
          ) : donations.length === 0 ? (
            <EmptyState
              title="No food donations found"
              description="Try adjusting your filters or check back soon for new donations."
            />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {donations.map(d => (
                  <FoodCard
                    key={d.id}
                    donation={d}
                    showActions={isAuthenticated}
                    onRequest={handleRequest}
                  />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center gap-2">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-outline text-sm py-2 px-4 disabled:opacity-50">
                    Previous
                  </button>
                  <span className="flex items-center px-4 text-sm text-gray-600">
                    Page {page} of {totalPages}
                  </span>
                  <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-outline text-sm py-2 px-4 disabled:opacity-50">
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <Footer />
    </div>
  )
}
