import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  MapPin, Phone, Mail, User, Building2, Truck,
  CheckCircle, Clock, ChevronLeft, RefreshCw, Package,
} from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { DonationStatusBadge } from '../../components/ui/StatusBadge'
import api from '../../api/client'
import { clsx } from 'clsx'

export default function DonationTracking() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [data, setData]       = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const load = async () => {
    try {
      const r = await api.get(`/tracking/donation/${id}`)
      setData(r.data)
      setLastUpdated(new Date())
    } catch {
      navigate('/dashboard/donor/donations')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // Auto-refresh every 30 seconds
    intervalRef.current = setInterval(load, 30000)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [id])

  if (loading) return (
    <DashboardLayout>
      <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
    </DashboardLayout>
  )

  if (!data) return null

  const { donation, request, receiver, organization, volunteer, assignment, timeline } = data

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-5">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-primary-light">
              <ChevronLeft className="w-5 h-5 text-primary" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-text">Track Donation</h1>
              <p className="text-sm text-gray-500">{donation.title}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">
              Updated {lastUpdated.toLocaleTimeString()}
            </span>
            <button
              onClick={load}
              className="p-2 rounded-lg hover:bg-primary-light text-primary"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Donation summary */}
        <div className="card p-5">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-semibold text-text text-lg">{donation.title}</h2>
              <p className="text-sm text-gray-500 mt-1">
                {donation.quantity} {donation.quantity_unit} · {donation.pickup_address}
              </p>
            </div>
            <DonationStatusBadge status={donation.status} />
          </div>
        </div>

        {/* Timeline */}
        <div className="card p-5">
          <h2 className="font-semibold text-text mb-5 flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" /> Delivery Timeline
          </h2>
          <div className="space-y-0">
            {timeline.map((step: any, i: number) => (
              <div key={step.step} className="flex gap-4">
                {/* Icon + line */}
                <div className="flex flex-col items-center">
                  <div className={clsx(
                    'w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0 border-2 transition-all',
                    step.done
                      ? 'bg-primary border-primary text-white shadow-md'
                      : 'bg-white border-gray-200 text-gray-300'
                  )}>
                    {step.done ? '✓' : step.icon}
                  </div>
                  {i < timeline.length - 1 && (
                    <div className={clsx(
                      'w-0.5 flex-1 my-1 min-h-[24px]',
                      step.done ? 'bg-primary' : 'bg-gray-200'
                    )} />
                  )}
                </div>

                {/* Content */}
                <div className="pb-5 flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className={clsx(
                      'font-semibold',
                      step.done ? 'text-text' : 'text-gray-400'
                    )}>
                      {step.label}
                    </p>
                    {step.timestamp && (
                      <span className="text-xs text-gray-400 ml-2 flex-shrink-0">
                        {new Date(step.timestamp).toLocaleString()}
                      </span>
                    )}
                  </div>
                  <p className={clsx(
                    'text-sm mt-0.5',
                    step.done ? 'text-gray-500' : 'text-gray-300'
                  )}>
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Receiver / NGO info */}
        {(receiver || organization) && (
          <div className="card p-5">
            <h2 className="font-semibold text-text mb-4 flex items-center gap-2">
              {organization
                ? <><Building2 className="w-5 h-5 text-primary" /> Organization Details</>
                : <><User className="w-5 h-5 text-primary" /> Receiver Details</>
              }
            </h2>

            {organization && (
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-primary-light rounded-xl">
                  <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
                    <Building2 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-text">{organization.name}</p>
                    <div className="flex items-center gap-2">
                      {organization.type && (
                        <span className="badge badge-blue text-xs">{organization.type}</span>
                      )}
                      <span className={clsx(
                        'badge text-xs',
                        organization.status === 'approved' ? 'badge-green' : 'badge-yellow'
                      )}>
                        {organization.status === 'approved' ? '✓ Verified' : 'Pending Verification'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {organization.contact_email && (
                    <div className="flex items-center gap-2 p-3 bg-bg rounded-lg">
                      <Mail className="w-4 h-4 text-primary flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs text-gray-400">Email</p>
                        <p className="text-sm font-medium text-text truncate">{organization.contact_email}</p>
                      </div>
                    </div>
                  )}
                  {organization.contact_phone && (
                    <div className="flex items-center gap-2 p-3 bg-bg rounded-lg">
                      <Phone className="w-4 h-4 text-primary flex-shrink-0" />
                      <div>
                        <p className="text-xs text-gray-400">Phone</p>
                        <p className="text-sm font-medium text-text">{organization.contact_phone}</p>
                      </div>
                    </div>
                  )}
                  {organization.address && (
                    <div className="flex items-start gap-2 p-3 bg-bg rounded-lg sm:col-span-2">
                      <MapPin className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs text-gray-400">Address</p>
                        <p className="text-sm font-medium text-text">{organization.address}</p>
                      </div>
                    </div>
                  )}
                  {organization.registration_number && (
                    <div className="flex items-center gap-2 p-3 bg-bg rounded-lg">
                      <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                      <div>
                        <p className="text-xs text-gray-400">Registration</p>
                        <p className="text-sm font-medium text-text">{organization.registration_number}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {!organization && receiver && (
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-primary-light rounded-xl">
                  <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
                    <User className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-text">{receiver.full_name}</p>
                    <span className="badge badge-green text-xs capitalize">{receiver.role}</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {receiver.email && (
                    <div className="flex items-center gap-2 p-3 bg-bg rounded-lg">
                      <Mail className="w-4 h-4 text-primary" />
                      <div className="min-w-0">
                        <p className="text-xs text-gray-400">Email</p>
                        <p className="text-sm font-medium text-text truncate">{receiver.email}</p>
                      </div>
                    </div>
                  )}
                  {receiver.phone && (
                    <div className="flex items-center gap-2 p-3 bg-bg rounded-lg">
                      <Phone className="w-4 h-4 text-primary" />
                      <div>
                        <p className="text-xs text-gray-400">Phone</p>
                        <p className="text-sm font-medium text-text">{receiver.phone}</p>
                      </div>
                    </div>
                  )}
                  {receiver.city && (
                    <div className="flex items-center gap-2 p-3 bg-bg rounded-lg">
                      <MapPin className="w-4 h-4 text-primary" />
                      <div>
                        <p className="text-xs text-gray-400">City</p>
                        <p className="text-sm font-medium text-text">{receiver.city}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Volunteer info */}
        {volunteer && (
          <div className="card p-5">
            <h2 className="font-semibold text-text mb-4 flex items-center gap-2">
              <Truck className="w-5 h-5 text-primary" /> Volunteer / Delivery Agent
            </h2>
            <div className="flex items-center gap-3 p-3 bg-primary-light rounded-xl mb-3">
              <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
                <Truck className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="font-semibold text-text">{volunteer.name}</p>
                <p className="text-sm text-gray-500">
                  {volunteer.total_deliveries} deliveries completed
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {volunteer.phone && (
                <div className="flex items-center gap-2 p-3 bg-bg rounded-lg">
                  <Phone className="w-4 h-4 text-primary" />
                  <div>
                    <p className="text-xs text-gray-400">Phone</p>
                    <p className="text-sm font-medium text-text">{volunteer.phone}</p>
                  </div>
                </div>
              )}
              {assignment && (
                <div className="flex items-center gap-2 p-3 bg-bg rounded-lg">
                  <Package className="w-4 h-4 text-primary" />
                  <div>
                    <p className="text-xs text-gray-400">Status</p>
                    <p className="text-sm font-medium text-text capitalize">
                      {assignment.status.replace(/_/g, ' ')}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* No request yet */}
        {!request && (
          <div className="card p-8 text-center">
            <div className="text-4xl mb-3">📭</div>
            <h3 className="font-semibold text-text">No requests yet</h3>
            <p className="text-sm text-gray-500 mt-1">
              Once someone requests this donation, you'll see their details and delivery tracking here.
            </p>
            <p className="text-xs text-gray-400 mt-3">
              Auto-refreshing every 30 seconds...
            </p>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
