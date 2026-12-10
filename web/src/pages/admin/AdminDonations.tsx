import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { format } from 'date-fns'
import DashboardLayout from '../../components/layout/DashboardLayout'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import EmptyState from '../../components/ui/EmptyState'
import { DonationStatusBadge } from '../../components/ui/StatusBadge'
import { foodApi } from '../../api/food'
import type { FoodDonation } from '../../types'

export default function AdminDonations() {
  const [donations, setDonations] = useState<FoodDonation[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)

  const load = () => {
    setLoading(true)
    foodApi.getDonations({ page, search, status: status || undefined, page_size: 20 })
      .then(r => {
        setDonations(r.data.items)
        setTotalPages(r.data.pages)
        setTotal(r.data.total)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [page, status])

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-text">All Donations</h1>
          <p className="text-gray-500 text-sm">{total} donations on the platform</p>
        </div>

        <div className="card p-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && load()}
              placeholder="Search donations..."
              className="input-field pl-10"
            />
          </div>
          <select value={status} onChange={e => { setStatus(e.target.value); setPage(1) }} className="input-field sm:w-48">
            <option value="">All Statuses</option>
            {['available','requested','approved','assigned','collected','delivered','completed','expired','cancelled'].map(s => (
              <option key={s} value={s}>{s.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase())}</option>
            ))}
          </select>
          <button onClick={() => { setPage(1); load() }} className="btn-primary">Search</button>
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
        ) : donations.length === 0 ? (
          <EmptyState title="No donations found" description="Try adjusting your filters." />
        ) : (
          <>
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-bg border-b border-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600">Food Item</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600">Category</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600">Qty</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600">Status</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600">Deadline</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600">Created</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {donations.map(d => (
                      <tr key={d.id} className="hover:bg-bg/50">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{d.category?.icon || '🍽️'}</span>
                            <div>
                              <p className="font-medium text-text line-clamp-1">{d.title}</p>
                              <p className="text-xs text-gray-400">{d.is_vegetarian ? '🌿 Veg' : '🍗 Non-Veg'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-gray-600">{d.category?.name || '—'}</td>
                        <td className="px-4 py-3 text-gray-600">{d.quantity} {d.quantity_unit}</td>
                        <td className="px-4 py-3"><DonationStatusBadge status={d.status} /></td>
                        <td className="px-4 py-3 text-gray-500 text-xs">{format(new Date(d.collection_deadline), 'dd MMM yy')}</td>
                        <td className="px-4 py-3 text-gray-500 text-xs">{format(new Date(d.created_at), 'dd MMM yy')}</td>
                        <td className="px-4 py-3">
                          <Link to={`/food/${d.id}`} className="text-xs px-2 py-1 rounded bg-primary-light text-primary hover:bg-primary hover:text-white transition-colors font-medium">
                            View
                          </Link>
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
