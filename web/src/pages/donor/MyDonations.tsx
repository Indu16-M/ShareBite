import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Edit2, XCircle, Package } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import DashboardLayout from '../../components/layout/DashboardLayout'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import EmptyState from '../../components/ui/EmptyState'
import { DonationStatusBadge } from '../../components/ui/StatusBadge'
import { foodApi } from '../../api/food'
import type { FoodDonation } from '../../types'

export default function MyDonations() {
  const [donations, setDonations] = useState<FoodDonation[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)

  const load = () => {
    setLoading(true)
    foodApi.getMyDonations({ page, status: statusFilter || undefined })
      .then(r => {
        setDonations(r.data.items)
        setTotalPages(r.data.pages)
        setTotal(r.data.total)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [page, statusFilter])

  const handleCancel = async (id: number) => {
    if (!confirm('Cancel this donation?')) return
    try {
      await foodApi.cancelDonation(id)
      toast.success('Donation cancelled')
      load()
    } catch {}
  }

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-text">My Donations</h1>
            <p className="text-gray-500 text-sm">{total} total donations</p>
          </div>
          <Link to="/dashboard/donor/create" className="btn-primary flex items-center gap-2 text-sm">
            <Plus size={16} /> New Donation
          </Link>
        </div>

        {/* Filter */}
        <div className="flex gap-2 flex-wrap">
          {['', 'available', 'requested', 'approved', 'completed', 'expired', 'cancelled'].map(s => (
            <button
              key={s}
              onClick={() => { setStatusFilter(s); setPage(1) }}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                statusFilter === s ? 'bg-primary text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-primary'
              }`}
            >
              {s === '' ? 'All' : s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
        ) : donations.length === 0 ? (
          <EmptyState
            title="No donations found"
            description="You haven't created any food donations yet."
            action={<Link to="/dashboard/donor/create" className="btn-primary">Create Donation</Link>}
          />
        ) : (
          <>
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-bg border-b border-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600">Food Item</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600">Category</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600">Quantity</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600">Status</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600">Deadline</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {donations.map(d => (
                      <tr key={d.id} className="hover:bg-bg/50">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary-light rounded-lg flex items-center justify-center text-xl flex-shrink-0">
                              {d.food_image_url
                                ? <img src={d.food_image_url} className="w-full h-full object-cover rounded-lg" alt="" />
                                : (d.category?.icon || '🍽️')}
                            </div>
                            <div>
                              <p className="font-medium text-text">{d.title}</p>
                              <p className="text-xs text-gray-400">{d.is_vegetarian ? '🌿 Veg' : '🍗 Non-Veg'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-gray-600">{d.category?.name || '—'}</td>
                        <td className="px-4 py-3 text-gray-600">{d.quantity} {d.quantity_unit}</td>
                        <td className="px-4 py-3"><DonationStatusBadge status={d.status} /></td>
                        <td className="px-4 py-3 text-gray-600 text-xs">
                          {format(new Date(d.collection_deadline), 'dd MMM yy, hh:mm a')}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <Link
                              to={`/food/${d.id}`}
                              className="text-xs px-2 py-1 rounded bg-primary-light text-primary font-medium hover:bg-primary hover:text-white transition-colors"
                            >
                              View
                            </Link>
                            <Link
                              to={`/dashboard/donor/donations/${d.id}/track`}
                              className="text-xs px-2 py-1 rounded bg-blue-50 text-blue-600 font-medium hover:bg-blue-100 transition-colors"
                            >
                              Track
                            </Link>
                            {d.status === 'available' && (
                              <button
                                onClick={() => handleCancel(d.id)}
                                className="text-xs px-2 py-1 rounded bg-red-50 text-red-600 font-medium hover:bg-red-100 transition-colors"
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {totalPages > 1 && (
              <div className="flex justify-center gap-2">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-outline text-sm py-1.5 px-4 disabled:opacity-50">Previous</button>
                <span className="flex items-center px-3 text-sm text-gray-500">Page {page} of {totalPages}</span>
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-outline text-sm py-1.5 px-4 disabled:opacity-50">Next</button>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  )
}
