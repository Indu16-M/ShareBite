import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Building2, Upload, AlertCircle, CheckCircle, Clock } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import api from '../../api/client'
import type { Organization } from '../../types'

export default function NGOOrganization() {
  const [org, setOrg] = useState<Organization | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [mode, setMode] = useState<'view' | 'create' | 'edit'>('view')

  const { register, handleSubmit, reset, formState: { errors } } = useForm<any>()

  useEffect(() => {
    api.get('/organizations/my')
      .then(r => { setOrg(r.data); setMode('view') })
      .catch(() => setMode('create'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (org && mode === 'edit') {
      reset({
        org_name: org.org_name,
        org_type: org.org_type,
        registration_number: org.registration_number,
        description: org.description,
        address: org.address,
        contact_email: org.contact_email,
        contact_phone: org.contact_phone,
      })
    }
  }, [mode, org])

  const onSubmit = async (data: any) => {
    setSaving(true)
    try {
      if (mode === 'create') {
        const r = await api.post('/organizations/', data)
        setOrg(r.data)
        setMode('view')
        toast.success('Organization registered! Awaiting admin approval.')
      } else {
        const r = await api.put('/organizations/my', data)
        setOrg(r.data)
        setMode('view')
        toast.success('Organization updated!')
      }
    } catch {}
    setSaving(false)
  }

  const handleDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const form = new FormData()
    form.append('file', file)
    try {
      await api.post('/organizations/my/document', form, { headers: { 'Content-Type': 'multipart/form-data' } })
      toast.success('Document uploaded!')
      const r = await api.get('/organizations/my')
      setOrg(r.data)
    } catch {}
    setUploading(false)
  }

  const STATUS_INFO: Record<string, { icon: React.ReactNode; text: string; color: string }> = {
    pending: { icon: <Clock className="w-5 h-5" />, text: 'Awaiting admin verification', color: 'text-yellow-600 bg-yellow-50' },
    approved: { icon: <CheckCircle className="w-5 h-5" />, text: 'Verified Organization', color: 'text-green-600 bg-green-50' },
    rejected: { icon: <AlertCircle className="w-5 h-5" />, text: 'Verification rejected', color: 'text-red-600 bg-red-50' },
  }

  if (loading) return <DashboardLayout><div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div></DashboardLayout>

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold text-text">
              {mode === 'create' ? 'Register Organization' : 'My Organization'}
            </h1>
          </div>
          {org && mode === 'view' && (
            <button onClick={() => setMode('edit')} className="btn-outline text-sm">Edit</button>
          )}
        </div>

        {/* Status Banner */}
        {org && mode === 'view' && (
          <div className={`flex items-center gap-3 p-4 rounded-xl ${STATUS_INFO[org.status]?.color || 'bg-gray-50'}`}>
            {STATUS_INFO[org.status]?.icon}
            <div>
              <p className="font-semibold">{STATUS_INFO[org.status]?.text}</p>
              {org.status === 'pending' && (
                <p className="text-sm opacity-80">An admin will review your registration shortly.</p>
              )}
            </div>
          </div>
        )}

        {/* View Mode */}
        {org && mode === 'view' && (
          <div className="card p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              {[
                { label: 'Organization Name', value: org.org_name },
                { label: 'Type', value: org.org_type },
                { label: 'Registration Number', value: org.registration_number },
                { label: 'Contact Email', value: org.contact_email },
                { label: 'Contact Phone', value: org.contact_phone },
                { label: 'Address', value: org.address },
              ].map(f => f.value ? (
                <div key={f.label}>
                  <p className="text-gray-400 text-xs font-medium uppercase">{f.label}</p>
                  <p className="font-medium text-text">{f.value}</p>
                </div>
              ) : null)}
            </div>
            {org.description && (
              <div>
                <p className="text-gray-400 text-xs font-medium uppercase mb-1">Description</p>
                <p className="text-gray-600">{org.description}</p>
              </div>
            )}

            {/* Document upload */}
            <div className="pt-3 border-t border-gray-100">
              <p className="text-sm font-medium text-text mb-2">Registration Document</p>
              {org.document_url ? (
                <div className="flex items-center gap-3">
                  <a href={org.document_url} target="_blank" rel="noopener" className="text-primary text-sm hover:underline">
                    📄 View Document
                  </a>
                  <label className="text-xs text-gray-500 cursor-pointer hover:text-primary">
                    Replace
                    <input type="file" accept=".pdf,.jpg,.png" className="hidden" onChange={handleDocUpload} />
                  </label>
                </div>
              ) : (
                <label className="flex items-center gap-2 cursor-pointer text-sm text-primary hover:underline">
                  {uploading ? <LoadingSpinner size="sm" /> : <Upload className="w-4 h-4" />}
                  Upload registration document
                  <input type="file" accept=".pdf,.jpg,.png" className="hidden" onChange={handleDocUpload} />
                </label>
              )}
            </div>
          </div>
        )}

        {/* Create / Edit Form */}
        {(mode === 'create' || mode === 'edit') && (
          <div className="card p-6">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text mb-1.5">Organization Name *</label>
                <input {...register('org_name', { required: 'Required' })} placeholder="e.g. Helping Hands NGO" className="input-field" />
                {errors.org_name && <p className="text-red-500 text-xs mt-1">{String(errors.org_name.message)}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text mb-1.5">Organization Type</label>
                  <select {...register('org_type')} className="input-field">
                    <option value="">Select type</option>
                    <option value="NGO">NGO</option>
                    <option value="Charity">Charity</option>
                    <option value="Trust">Trust</option>
                    <option value="Foundation">Foundation</option>
                    <option value="Society">Society</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-1.5">Registration Number</label>
                  <input {...register('registration_number')} placeholder="REG/2024/001" className="input-field" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-text mb-1.5">Description</label>
                <textarea {...register('description')} rows={3} placeholder="Describe your organization's mission..." className="input-field resize-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-text mb-1.5">Address</label>
                <textarea {...register('address')} rows={2} placeholder="Full address" className="input-field resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text mb-1.5">Contact Email</label>
                  <input {...register('contact_email')} type="email" placeholder="org@example.com" className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-1.5">Contact Phone</label>
                  <input {...register('contact_phone')} placeholder="+91 98765 43210" className="input-field" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                {mode === 'edit' && (
                  <button type="button" onClick={() => setMode('view')} className="btn-outline flex-1">Cancel</button>
                )}
                <button type="submit" disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  {saving ? <LoadingSpinner size="sm" /> : mode === 'create' ? 'Register Organization' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
