import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import DashboardLayout from '../../components/layout/DashboardLayout'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import EmptyState from '../../components/ui/EmptyState'
import { adminApi } from '../../api/admin'
import { List, ChevronLeft, ChevronRight } from 'lucide-react'

export default function AdminAuditLogs() {
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  useEffect(() => {
    setLoading(true)
    adminApi.getAuditLogs(page)
      .then(r => { setLogs(r.data.items); setTotal(r.data.total) })
      .finally(() => setLoading(false))
  }, [page])

  const totalPages = Math.ceil(total / 20)

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div className="flex items-center gap-2">
          <List className="w-6 h-6 text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-text">Audit Logs</h1>
            <p className="text-gray-500 text-sm">{total} admin actions logged</p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
        ) : logs.length === 0 ? (
          <EmptyState title="No logs yet" description="Admin actions will appear here." />
        ) : (
          <>
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-bg border-b border-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600">Action</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600">Target</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600">Admin ID</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600">IP Address</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {logs.map((l: any) => (
                      <tr key={l.id} className="hover:bg-bg/50">
                        <td className="px-4 py-3">
                          <span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded">{l.action}</span>
                        </td>
                        <td className="px-4 py-3 text-gray-600 text-xs">
                          {l.target_type && `${l.target_type} #${l.target_id}`}
                          {l.details && <span className="block text-gray-400 truncate max-w-xs">{l.details}</span>}
                        </td>
                        <td className="px-4 py-3 text-gray-600">{l.admin_id}</td>
                        <td className="px-4 py-3 text-gray-500 font-mono text-xs">{l.ip_address || '—'}</td>
                        <td className="px-4 py-3 text-gray-500 text-xs">
                          {l.created_at ? format(new Date(l.created_at), 'dd MMM yy, HH:mm:ss') : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {totalPages > 1 && (
                <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
                  <span className="text-sm text-gray-500">Page {page} of {totalPages}</span>
                  <div className="flex gap-2">
                    <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-outline text-xs py-1 px-2 disabled:opacity-50"><ChevronLeft size={14} /></button>
                    <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-outline text-xs py-1 px-2 disabled:opacity-50"><ChevronRight size={14} /></button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  )
}
