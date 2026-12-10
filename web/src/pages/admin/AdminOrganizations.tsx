import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import DashboardLayout from '../../components/layout/DashboardLayout'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import EmptyState from '../../components/ui/EmptyState'
import api from '../../api/client'
import type { Organization } from '../../types'
import { Building2, CheckCircle, XCircle } from 'lucide-react'

const STATUS_COLORS: Record<string, string> = {
  pending: 'badge-yellow',
  approved: 'badge-green',
  rejected: 'badge-red',
  suspended: 'badge-gray',
}

export default function AdminOrganizations() {
  const [orgs, setOrgs] = useState<Organization[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')

  const load = () => {
    setLoading(true)
    api.get('/organizations/', { params: { status: statusFilter || undefined } })
      .then(r => setOrgs(r.data))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [statusFilter])

  const verify = async (orgId: number, action: 'approve' | 'reject') => {
    const notes = action === 'reject' ? prompt('Rejection reason (optional):') : undefined
    try {
      await api.put(`/organizations/${orgId}/verify`, { action, notes })
      toast.success(`Organization ${action}d`)
      load()
    } catch {}
  }

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-text">Organizations / NGOs</h1>
            <p className="text-gray-500 text-sm">{orgs.length} organizations</p>
          </div>
        </div>

        <div className="flex gap-2">
          {['', 'pending', 'approved', 'rejected'].map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                statusFilter === s ? 'bg-primary text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-primary'
              }`}
            >
              {s === '' ? 'All' : s.replace(/\b\w/g, c => c.toUpperCase())}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
        ) : orgs.length === 0 ? (
          <EmptyState title="No organizations" description="No organizations found for the selected filter." />
        ) : (
          <div className="space-y-3">
            {orgs.map(org => (
              <div key={org.id} className="card p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex gap-4 items-start flex-1 min-w-0">
                    <div className="w-12 h-12 bg-primary-light rounded-xl flex items-center justify-center flex-shrink-0">
                      <Building2 className="w-6 h-6 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <p className="font-semibold text-text">{org.org_name}</p>
                        <span className={`badge ${STATUS_COLORS[org.status] || 'badge-gray'}`}>{org.status}</span>
                        {org.org_type && <span className="badge badge-blue">{org.org_type}</span>}
                      </div>
                      {org.description && <p className="text-sm text-gray-500 line-clamp-2">{org.description}</p>}
                      <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-500">
                        {org.contact_email && <span>✉️ {org.contact_email}</span>}
                        {org.contact_phone && <span>📞 {org.contact_phone}</span>}
                        {org.registration_number && <span>📋 Reg: {org.registration_number}</span>}
                        {org.address && <span>📍 {org.address}</span>}
                      </div>
                      {org.document_url && (
                        <a href={org.document_url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline mt-1 block">
                          📄 View Registration Document
                        </a>
                      )}
                    </div>
                  </div>
                  {org.status === 'pending' && (
                    <div className="flex gap-2 flex-shrink-0">
                      <button
                        onClick={() => verify(org.id, 'approve')}
                        className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-green-50 text-green-700 font-medium hover:bg-green-100"
                      >
                        <CheckCircle className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button
                        onClick={() => verify(org.id, 'reject')}
                        className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-red-50 text-red-600 font-medium hover:bg-red-100"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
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
