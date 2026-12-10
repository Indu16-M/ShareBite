import { useState, useEffect } from 'react'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'
import DashboardLayout from '../../components/layout/DashboardLayout'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import EmptyState from '../../components/ui/EmptyState'
import { RequestStatusBadge } from '../../components/ui/StatusBadge'
import { requestsApi } from '../../api/requests'
import type { FoodRequest } from '../../types'

export default function IncomingRequests() {
  const [requests, setRequests] = useState<FoodRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)

  const load = () => {
    setLoading(true)
    requestsApi.getIncomingRequests({ page, status: filter || undefined })
      .then(r => {
        setRequests(r.data.items)
        setTotalPages(r.data.pages)
        setTotal(r.data.total)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [page, filter])

  const approve = async (id: number) => {
    try {
      await requestsApi.approveRequest(id)
      toast.success('Request approved ✅')
      load()
    } catch {}
  }

  const reject = async (id: number) => {
    const reason = prompt('Reason for rejection (optional):')
    try {
      await requestsApi.rejectRequest(id, reason || undefined)
      toast.success('Request rejected')
      load()
    } catch {}
  }

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-text">Incoming Requests</h1>
            <p className="text-gray-500 text-sm">{total} requests for your donations</p>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 flex-wrap">
          {['', 'pending', 'approved', 'rejected', 'cancelled'].map(s => (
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
          <EmptyState title="No requests yet" description="You'll see food requests from recipients here." />
        ) : (
          <div className="space-y-3">
            {requests.map(req => (
              <div key={req.id} className="card p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <RequestStatusBadge status={req.status} />
                      <span className="text-xs text-gray-400">
                        {formatDistanceToNow(new Date(req.created_at), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="font-semibold text-text">
                      {req.donation?.title || `Donation #${req.donation_id}`}
                    </p>
                    <p className="text-sm text-gray-500 mt-0.5">
                      Requested by: <span className="font-medium">{req.requester?.profile?.full_name || req.requester?.email || 'Unknown'}</span>
                      {' · '}Quantity: <span className="font-medium">{req.quantity_requested} {req.donation?.quantity_unit}</span>
                    </p>
                    {req.notes && (
                      <p className="text-sm text-gray-500 mt-1 italic">"{req.notes}"</p>
                    )}
                    {req.rejection_reason && (
                      <p className="text-sm text-red-500 mt-1">Reason: {req.rejection_reason}</p>
                    )}
                  </div>
                  {req.status === 'pending' && (
                    <div className="flex gap-2 flex-shrink-0">
                      <button
                        onClick={() => approve(req.id)}
                        className="btn-primary text-sm py-1.5 px-4"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => reject(req.id)}
                        className="text-sm px-4 py-1.5 rounded-lg border border-red-300 text-red-600 hover:bg-red-50 font-medium transition-colors"
                      >
                        Reject
                      </button>
                    </div>
                  )}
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
