import { useState, useEffect } from 'react'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'
import DashboardLayout from '../../components/layout/DashboardLayout'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import EmptyState from '../../components/ui/EmptyState'
import { adminApi } from '../../api/admin'
import { ShieldAlert, CheckCircle } from 'lucide-react'

export default function AdminReports() {
  const [reports, setReports] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')

  const load = () => {
    setLoading(true)
    adminApi.getReports(filter || undefined)
      .then(r => setReports(r.data))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [filter])

  const resolve = async (id: number) => {
    const notes = prompt('Resolution notes (optional):')
    try {
      await adminApi.resolveReport(id, notes || undefined)
      toast.success('Report resolved')
      load()
    } catch {}
  }

  const STATUS_COLORS: Record<string, string> = {
    open: 'badge-red',
    investigating: 'badge-yellow',
    resolved: 'badge-green',
  }

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-text">Reports & Complaints</h1>
            <p className="text-gray-500 text-sm">Review and resolve reported issues</p>
          </div>
        </div>

        <div className="flex gap-2">
          {['', 'open', 'investigating', 'resolved'].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                filter === s ? 'bg-primary text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-primary'
              }`}
            >
              {s === '' ? 'All' : s.replace(/\b\w/g, c => c.toUpperCase())}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
        ) : reports.length === 0 ? (
          <EmptyState title="No reports" description="No reports found." />
        ) : (
          <div className="space-y-3">
            {reports.map((r: any) => (
              <div key={r.id} className="card p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className={`badge ${STATUS_COLORS[r.status] || 'badge-gray'}`}>{r.status}</span>
                      <span className="text-xs text-gray-400">
                        {formatDistanceToNow(new Date(r.created_at), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="font-semibold text-text">{r.reason}</p>
                    {r.description && <p className="text-sm text-gray-500 mt-1">{r.description}</p>}
                    <div className="flex gap-4 mt-2 text-xs text-gray-400">
                      <span>Reporter ID: {r.reporter_id}</span>
                      {r.donation_id && <span>Donation ID: {r.donation_id}</span>}
                    </div>
                  </div>
                  {r.status !== 'resolved' && (
                    <button onClick={() => resolve(r.id)} className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-green-50 text-green-700 font-medium hover:bg-green-100 flex-shrink-0">
                      <CheckCircle className="w-3.5 h-3.5" /> Resolve
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
