import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { MapPin, Clock, Users, Leaf, AlertTriangle, ChevronLeft } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import Navbar from '../../components/layout/Navbar'
import Footer from '../../components/layout/Footer'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { DonationStatusBadge } from '../../components/ui/StatusBadge'
import { foodApi } from '../../api/food'
import { requestsApi } from '../../api/requests'
import { useAuth } from '../../context/AuthContext'
import type { FoodDonation } from '../../types'

export default function FoodDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { isAuthenticated, user } = useAuth()
  const navigate = useNavigate()
  const [donation, setDonation] = useState<FoodDonation | null>(null)
  const [loading, setLoading] = useState(true)
  const [requesting, setRequesting] = useState(false)
  const [qty, setQty] = useState(1)

  useEffect(() => {
    if (!id) return
    foodApi.getDonation(Number(id))
      .then(r => setDonation(r.data))
      .catch(() => navigate('/food'))
      .finally(() => setLoading(false))
  }, [id])

  const handleRequest = async () => {
    if (!isAuthenticated) { navigate('/login'); return }
    if (!donation) return
    setRequesting(true)
    try {
      await requestsApi.createRequest({
        donation_id: donation.id,
        quantity_requested: qty,
      })
      toast.success('Food request submitted successfully!')
      setDonation(d => d ? { ...d, status: 'requested' } : d)
    } catch {
    } finally {
      setRequesting(false)
    }
  }

  if (loading) return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 flex justify-center items-center">
        <LoadingSpinner size="lg" />
      </div>
    </div>
  )

  if (!donation) return null

  const deadline = new Date(donation.collection_deadline)
  const isExpired = donation.is_expired || deadline < new Date()

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 bg-bg py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 text-sm text-gray-500 hover:text-primary mb-6"
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </button>

          <div className="card overflow-hidden">
            {/* Image */}
            <div className="h-72 bg-primary-light relative">
              {donation.food_image_url ? (
                <img src={donation.food_image_url} alt={donation.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-8xl">
                  {donation.category?.icon || '🍽️'}
                </div>
              )}
              <div className="absolute top-4 left-4 flex gap-2">
                <DonationStatusBadge status={donation.status} />
                {donation.is_vegetarian && (
                  <span className="badge bg-green-500 text-white">
                    <Leaf className="w-3 h-3 mr-1" /> Vegetarian
                  </span>
                )}
              </div>
            </div>

            <div className="p-6 md:p-8">
              <div className="flex flex-col md:flex-row md:items-start gap-6">
                <div className="flex-1">
                  <h1 className="text-2xl font-bold text-text mb-1">{donation.title}</h1>
                  <p className="text-primary font-medium mb-4">{donation.category?.name}</p>

                  {donation.description && (
                    <p className="text-gray-600 mb-6 leading-relaxed">{donation.description}</p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                    <div className="flex items-center gap-3 p-3 bg-bg rounded-lg">
                      <Users className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-xs text-gray-500">Quantity</p>
                        <p className="font-semibold text-text">{donation.quantity} {donation.quantity_unit}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-bg rounded-lg">
                      <MapPin className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-xs text-gray-500">Pickup Location</p>
                        <p className="font-semibold text-text text-sm">{donation.pickup_address}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-bg rounded-lg">
                      <Clock className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-xs text-gray-500">Prepared At</p>
                        <p className="font-semibold text-text">{format(new Date(donation.prepared_at), 'dd MMM yyyy, hh:mm a')}</p>
                      </div>
                    </div>
                    <div className={`flex items-center gap-3 p-3 rounded-lg ${isExpired ? 'bg-red-50' : 'bg-bg'}`}>
                      <Clock className={`w-5 h-5 ${isExpired ? 'text-red-500' : 'text-primary'}`} />
                      <div>
                        <p className="text-xs text-gray-500">Collect By</p>
                        <p className={`font-semibold text-sm ${isExpired ? 'text-red-600' : 'text-text'}`}>
                          {format(deadline, 'dd MMM yyyy, hh:mm a')}
                          {isExpired && ' (Expired)'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {donation.storage_info && (
                    <div className="mb-4">
                      <h3 className="font-semibold text-text mb-1">Storage Information</h3>
                      <p className="text-gray-600 text-sm">{donation.storage_info}</p>
                    </div>
                  )}

                  {donation.allergens && (
                    <div className="mb-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                      <div className="flex items-center gap-2 mb-1">
                        <AlertTriangle className="w-4 h-4 text-yellow-600" />
                        <span className="font-semibold text-sm text-yellow-700">Allergen Information</span>
                      </div>
                      <p className="text-sm text-yellow-700">{donation.allergens}</p>
                    </div>
                  )}

                  {donation.handling_instructions && (
                    <div className="mb-4">
                      <h3 className="font-semibold text-text mb-1">Handling Instructions</h3>
                      <p className="text-gray-600 text-sm">{donation.handling_instructions}</p>
                    </div>
                  )}

                  <div className="p-3 bg-gray-50 rounded-lg text-xs text-gray-500 border">
                    <strong>Food Safety Disclaimer:</strong> ShareBite facilitates food sharing but cannot guarantee food quality. Collect food before the stated deadline and verify safety before consumption.
                  </div>
                </div>

                {/* Request Panel */}
                {!isExpired && donation.status === 'available' && (
                  <div className="md:w-64 card p-5 shadow-sm">
                    <h3 className="font-semibold text-text mb-4">Request This Food</h3>
                    <div className="mb-4">
                      <label className="block text-sm text-gray-600 mb-1.5">Quantity needed</label>
                      <input
                        type="number"
                        min={1}
                        max={donation.quantity}
                        value={qty}
                        onChange={e => setQty(Number(e.target.value))}
                        className="input-field"
                      />
                      <p className="text-xs text-gray-400 mt-1">Available: {donation.quantity} {donation.quantity_unit}</p>
                    </div>
                    {isAuthenticated && (user?.role === 'recipient' || user?.role === 'ngo') ? (
                      <button
                        onClick={handleRequest}
                        disabled={requesting}
                        className="btn-primary w-full flex items-center justify-center gap-2"
                        data-testid="request-food-btn"
                      >
                        {requesting ? <LoadingSpinner size="sm" /> : 'Request Food'}
                      </button>
                    ) : !isAuthenticated ? (
                      <Link to="/login" className="btn-primary w-full text-center block">
                        Login to Request
                      </Link>
                    ) : (
                      <p className="text-sm text-gray-500 text-center">Only recipients can request food</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
