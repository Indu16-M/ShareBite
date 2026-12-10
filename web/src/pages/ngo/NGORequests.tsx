import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'
import DashboardLayout from '../../components/layout/DashboardLayout'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import EmptyState from '../../components/ui/EmptyState'
import { RequestStatusBadge } from '../../components/ui/StatusBadge'
import { requestsApi } from '../../api/requests'
import type { FoodRequest } from '../../types'

export default function NGORequests() {
  const [requests, setRequests] = useState<FoodRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const load = () => {
    setLoading(true)
    requestsApi.getMyRequests({ page, status: filter || undefined })
      .then(r => { setRequests(r.data.items); setTotalPages(r.data.pages) })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [page, filter])

  const cancel = async (id: number) => {
    if (!confirm('Cancel this request?')) return
    try {
      await requestsApi.cancelRequest(id)
      toast.success('Request cancelled')
      load()
    } catch {}
  }

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <h1 className="text-2xl font-bold text-text">Collection Requests</h1>

        <div className="flex gap-2 flex-wrap">
          {['', 'pending', 'approved', 'rejected', 'cancelled'].map(s => (
            <button key={s} onClick={() => { setFilter(s); setPage(1) }}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                filter === s ? 'bg-primary text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-primary'
              }`}>
              {s === '' ? 'All' : s.replace(/\b\w/g, c => c.toUpperCase())}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
        ) : requests.length === 0 ? (
          <EmptyState
            title="No requests yet"
            description="Browse available food and submit requests on behalf of your organization."
            action={<Link to="/food" className="btn-primary">Browse Food</Link>}
          />
        ) : (
          <div className="space-y-3">
            {requests.map(req => (
              <div key={req.id} className="card p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <RequestStatusBadge status={req.status} />
                      <span className="text-xs text-gray-400">{formatDistanceToNow(new Date(req.created_at), { addSuffix: true })}</span>
                    </div>
                    <p className="font-semibold text-text">{req.donation?.title || `Donation #${req.donation_id}`}</p>
                    <p className="text-sm text-gray-500 mt-0.5">
                      Quantity: <span className="font-medium">{req.quantity_requested} {req.donation?.quantity_unit}</span>
                      {req.donation?.pickup_address && <> · {req.donation.pickup_address}</>}
                    </p>
                    {req.status === 'approved' && (
                      <div className="mt-2 p-2.5 bg-green-50 rounded-lg text-sm text-green-700">
                        ✅ Approved! Please arrange collection from the pickup location.
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <Link to={`/food/${req.donation_id}`} className="text-xs px-3 py-1.5 rounded-lg bg-primary-light text-primary font-medium hover:bg-primary hover:text-white transition-colors">View</Link>
                    {req.status === 'pending' && (
                      <button onClick={() => cancel(req.id)} className="text-xs px-3 py-1.5 rounded-lg bg-red-50 text-red-600 font-medium hover:bg-red-100 transition-colors">Cancel</button>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {totalPages > 1 && (
              <div className="flex justify-center gap-2 pt-2">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-outline text-sm py-1.5 px-4 disabled:opacity-50">Previous</button>
                <span className="flex items-center px-3 text-sm text-gray-500">{page} / {totalPages}</span>
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-outline text-sm py-1.5 px-4 disabled:opacity-50">Next</button>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
