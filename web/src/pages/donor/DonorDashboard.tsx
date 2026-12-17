import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Package, PlusCircle, Clock, CheckCircle, List, TrendingUp } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { DonationStatusBadge } from '../../components/ui/StatusBadge'
import { foodApi } from '../../api/food'
import { requestsApi } from '../../api/requests'
import { useAuth } from '../../context/AuthContext'
import { formatDistanceToNow } from 'date-fns'
import type { FoodDonation, FoodRequest } from '../../types'

export default function DonorDashboard() {
  const { user } = useAuth()
  const [donations, setDonations] = useState<FoodDonation[]>([])
  const [requests, setRequests] = useState<FoodRequest[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      foodApi.getMyDonations({ page: 1 }),
      requestsApi.getIncomingRequests({ page: 1 }),
    ]).then(([d, r]) => {
      setDonations(d.data.items)
      setRequests(r.data.items)
    }).finally(() => setLoading(false))
  }, [])

  const stats = {
    total: donations.length,
    active: donations.filter(d => d.status === 'available').length,
    completed: donations.filter(d => d.status === 'completed').length,
    pending: requests.filter(r => r.status === 'pending').length,
  }

  if (loading) return (
    <DashboardLayout>
      <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
    </DashboardLayout>
  )

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-text">Donor Dashboard</h1>
            <p className="text-gray-500">Welcome back, {user?.profile?.full_name || user?.email}</p>
          </div>
          <Link to="/dashboard/donor/create" className="btn-primary flex items-center gap-2">
            <PlusCircle size={18} /> New Donation
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" data-testid="donor-stats">
          {[
            { label: 'Total Donations', value: stats.total, icon: <Package />, color: 'text-blue-600 bg-blue-50' },
            { label: 'Active', value: stats.active, icon: <Clock />, color: 'text-green-600 bg-green-50' },
            { label: 'Completed', value: stats.completed, icon: <CheckCircle />, color: 'text-teal-600 bg-teal-50' },
            { label: 'Pending Requests', value: stats.pending, icon: <List />, color: 'text-orange-600 bg-orange-50' },
          ].map((s) => (
            <div key={s.label} className="card p-5">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${s.color}`}>
                {s.icon}
              </div>
              <div className="text-2xl font-bold text-text">{s.value}</div>
              <div className="text-sm text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Donations */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-text">Recent Donations</h2>
              <Link to="/dashboard/donor/donations" className="text-sm text-primary hover:underline">View all</Link>
            </div>
            {donations.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Package className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">No donations yet</p>
                <Link to="/dashboard/donor/create" className="text-primary text-sm hover:underline">Create your first donation</Link>
              </div>
            ) : (
              <div className="space-y-3">
                {donations.slice(0, 5).map(d => (
                  <div key={d.id} className="flex items-center justify-between p-3 bg-bg rounded-lg">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm text-text truncate">{d.title}</p>
                      <p className="text-xs text-gray-500">
                        {formatDistanceToNow(new Date(d.created_at), { addSuffix: true })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 ml-2">
                      <DonationStatusBadge status={d.status} />
                      <Link
                        to={`/dashboard/donor/donations/${d.id}/track`}
                        className="text-xs px-2 py-1 rounded bg-blue-50 text-blue-600 font-medium hover:bg-blue-100 transition-colors"
                      >
                        Track
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Incoming Requests */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-text">Incoming Requests</h2>
              <Link to="/dashboard/donor/requests" className="text-sm text-primary hover:underline">View all</Link>
            </div>
            {requests.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <List className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">No requests yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {requests.slice(0, 5).map(r => (
                  <div key={r.id} className="flex items-center justify-between p-3 bg-bg rounded-lg">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm text-text truncate">
                        Request for {r.donation?.title || `Donation #${r.donation_id}`}
                      </p>
                      <p className="text-xs text-gray-500">
                        Qty: {r.quantity_requested} · {formatDistanceToNow(new Date(r.created_at), { addSuffix: true })}
                      </p>
                    </div>
                    <span className={`badge ${r.status === 'pending' ? 'badge-yellow' : r.status === 'approved' ? 'badge-green' : 'badge-red'}`}>
                      {r.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
