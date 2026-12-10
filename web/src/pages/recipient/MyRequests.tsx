import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'
import DashboardLayout from '../../components/layout/DashboardLayout'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import EmptyState from '../../components/ui/EmptyState'
import { RequestStatusBadge, DonationStatusBadge } from '../../components/ui/StatusBadge'
import { requestsApi } from '../../api/requests'
import type { FoodRequest } from '../../types'

export default function MyRequests() {
  const [requests, setRequests] = useState<FoodRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)

  const load = () => {
    setLoading(true)
    requestsApi.getMyRequests({ page, status: filter || undefined })
      .then(r => {
        setRequests(r.data.items)
        setTotalPages(r.data.pages)
        setTotal(r.data.total)
      })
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
        <div>
          <h1 className="text-2xl font-bold text-text">My Food Requests</h1>
          <p className="text-gray-500 text-sm">{total} requests submitted</p>
        </div>

        <div className="flex gap-2 flex-wrap">
          {['', 'pending', 'approved', 'rejected', 'cancelled', 'collected'].map(s => (
            <button
              key={s}
              onClick={() => { setFilter(s); setPage(1) }}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                filter === s ? 'bg-primary text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-primary'
              }`}
            >
              {s === '' ? 'All' : s.replace(/\b\w/g, c => c.toUpperCase())}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
        ) : requests.length === 0 ? (
          <EmptyState
            title="No requests yet"
            description="Browse available food and submit your first request."
            action={<Link to="/food" className="btn-primary">Browse Food</Link>}
          />
        ) : (
          <div className="space-y-3">
            {requests.map(req => (
              <div key={req.id} className="card p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1.5">
                      <RequestStatusBadge status={req.status} />
                      {req.donation && <DonationStatusBadge status={req.donation.status} />}
                      <span className="text-xs text-gray-400">
                        {formatDistanceToNow(new Date(req.created_at), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="font-semibold text-text">
                      {req.donation?.title || `Donation #${req.donation_id}`}
                    </p>
                    <p className="text-sm text-gray-500 mt-0.5">
                      Quantity requested: <span className="font-medium">{req.quantity_requested} {req.donation?.quantity_unit}</span>
                      {req.donation?.pickup_address && (
                        <> · Pickup: <span className="font-medium">{req.donation.pickup_address}</span></>
                      )}
                    </p>
                    {req.notes && <p className="text-sm text-gray-400 mt-1 italic">Note: "{req.notes}"</p>}

                    {req.status === 'approved' && (
                      <div className="mt-2 p-2.5 bg-green-50 rounded-lg text-sm text-green-700">
                        ✅ <strong>Approved!</strong> Please collect your food from the pickup address.
                        {req.donation?.collection_deadline && (
                          <span> Collect before {new Date(req.donation.collection_deadline).toLocaleString()}.</span>
                        )}
                      </div>
                    )}
                    {req.status === 'rejected' && req.rejection_reason && (
                      <p className="mt-1 text-sm text-red-500">Rejection reason: {req.rejection_reason}</p>
                    )}
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <Link to={`/food/${req.donation_id}`} className="text-xs px-3 py-1.5 rounded-lg bg-primary-light text-primary font-medium hover:bg-primary hover:text-white transition-colors">
                      View Food
                    </Link>
                    {req.status === 'pending' && (
                      <button onClick={() => cancel(req.id)} className="text-xs px-3 py-1.5 rounded-lg bg-red-50 text-red-600 font-medium hover:bg-red-100 transition-colors">
                        Cancel
                      </button>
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
