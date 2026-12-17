import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet'
import L from 'leaflet'
import {
  MapPin, Phone, Mail, User, Building2, Truck,
  CheckCircle, Clock, ChevronLeft, RefreshCw,
  Navigation, Zap,
} from 'lucide-react'
import { clsx } from 'clsx'
import DashboardLayout from '../../components/layout/DashboardLayout'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { DonationStatusBadge } from '../../components/ui/StatusBadge'
import api from '../../api/client'

// Fix Leaflet default icons
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// Colored map icons
const makeIcon = (color: string, emoji: string) =>
  L.divIcon({
    html: `<div style="background:${color};width:36px;height:36px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;font-size:16px">${emoji}</div>`,
    className: '',
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -20],
  })

const DONOR_ICON     = makeIcon('#168B52', '📍')
const VOLUNTEER_ICON = makeIcon('#2563EB', '🚴')
const RECIPIENT_ICON = makeIcon('#DC2626', '🏠')

export default function DonationTracking() {
  const { id }    = useParams<{ id: string }>()
  const navigate  = useNavigate()
  const [data, setData]       = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState(new Date())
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
    intervalRef.current = setInterval(load, 30000)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [id])

  if (loading) return (
    <DashboardLayout>
      <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
    </DashboardLayout>
  )

  if (!data) return null

  const { donation, request, receiver, organization, volunteer, assignment, timeline, map_pins } = data

  // Build map center
  const hasMap = map_pins && map_pins.length > 0
  const mapCenter: [number, number] = hasMap
    ? [map_pins[0].lat, map_pins[0].lng]
    : [28.6139, 77.2090]

  // Polyline route: donor → volunteer → recipient
  const routePoints: [number, number][] = map_pins
    ? map_pins.map((p: any) => [p.lat, p.lng] as [number, number])
    : []

  const volunteerPin = map_pins?.find((p: any) => p.type === 'volunteer')
  const isLive = volunteerPin?.is_live === true

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-5">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-primary-light">
              <ChevronLeft className="w-5 h-5 text-primary" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-text">Live Tracking</h1>
              <p className="text-sm text-gray-500">{donation.title}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isLive && (
              <span className="flex items-center gap-1.5 text-xs text-green-600 bg-green-50 px-3 py-1 rounded-full font-medium">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                Live
              </span>
            )}
            <span className="text-xs text-gray-400">
              {lastUpdated.toLocaleTimeString()}
            </span>
            <button onClick={load} className="p-2 rounded-lg hover:bg-primary-light text-primary">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* LIVE MAP */}
        <div className="card overflow-hidden">
          <div className="bg-primary-light px-4 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Navigation className="w-4 h-4 text-primary" />
              <span className="font-semibold text-primary text-sm">Live Delivery Map</span>
            </div>
            <div className="flex items-center gap-4 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded-full bg-green-500 inline-block" /> Pickup
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded-full bg-blue-500 inline-block" /> Volunteer
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded-full bg-red-500 inline-block" /> Delivery
              </span>
            </div>
          </div>

          {hasMap ? (
            <div style={{ height: '380px' }}>
              <MapContainer
                center={mapCenter}
                zoom={13}
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; OpenStreetMap contributors'
                />

                {/* Route line */}
                {routePoints.length >= 2 && (
                  <Polyline
                    positions={routePoints}
                    color="#168B52"
                    weight={3}
                    dashArray="6 6"
                    opacity={0.7}
                  />
                )}

                {/* Map pins */}
                {map_pins.map((pin: any) => {
                  const icon =
                    pin.type === 'donor'     ? DONOR_ICON :
                    pin.type === 'volunteer' ? VOLUNTEER_ICON :
                    RECIPIENT_ICON
                  return (
                    <Marker
                      key={pin.type}
                      position={[pin.lat, pin.lng]}
                      icon={icon}
                    >
                      <Popup>
                        <div className="text-sm min-w-[160px]">
                          <p className="font-bold text-text">
                            {pin.icon} {pin.label}
                          </p>
                          <p className="text-gray-500 text-xs mt-1">{pin.description}</p>
                          {pin.is_live && (
                            <p className="text-green-600 text-xs mt-1 font-medium">
                              🟢 Live location
                            </p>
                          )}
                        </div>
                      </Popup>
                    </Marker>
                  )
                })}
              </MapContainer>
            </div>
          ) : (
            <div className="h-72 flex flex-col items-center justify-center bg-gray-50 text-gray-400">
              <Navigation className="w-10 h-10 mb-3 opacity-30" />
              <p className="font-medium">Map unavailable</p>
              <p className="text-sm mt-1">
                {!assignment
                  ? 'Waiting for volunteer assignment'
                  : 'Volunteer location not yet shared'}
              </p>
            </div>
          )}
        </div>

        {/* ETA card when volunteer is live */}
        {volunteer?.location_live && (
          <div className="card p-4 bg-blue-50 border border-blue-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <Zap className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-text">Volunteer is on the way</p>
                <div className="flex gap-6 mt-1 text-sm text-gray-600">
                  {volunteer.distance_to_donor_km !== null && (
                    <span>
                      📍 <strong>{volunteer.distance_to_donor_km} km</strong> from pickup
                      {volunteer.eta_minutes_donor && ` (~${volunteer.eta_minutes_donor} min)`}
                    </span>
                  )}
                  {volunteer.distance_to_recipient_km !== null && (
                    <span>
                      🏠 <strong>{volunteer.distance_to_recipient_km} km</strong> from delivery
                      {volunteer.eta_minutes_recipient && ` (~${volunteer.eta_minutes_recipient} min)`}
                    </span>
                  )}
                </div>
              </div>
              <span className="flex items-center gap-1 text-xs text-green-600 font-medium">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" /> Live
              </span>
            </div>
          </div>
        )}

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
                <div className="pb-5 flex-1">
                  <div className="flex items-center justify-between">
                    <p className={clsx('font-semibold', step.done ? 'text-text' : 'text-gray-400')}>
                      {step.label}
                    </p>
                    {step.timestamp && (
                      <span className="text-xs text-gray-400 ml-2">
                        {new Date(step.timestamp).toLocaleString()}
                      </span>
                    )}
                  </div>
                  <p className={clsx('text-sm mt-0.5', step.done ? 'text-gray-500' : 'text-gray-300')}>
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Volunteer */}
        {volunteer && (
          <div className="card p-5">
            <h2 className="font-semibold text-text mb-4 flex items-center gap-2">
              <Truck className="w-5 h-5 text-primary" /> Volunteer
            </h2>
            <div className="flex items-center gap-3 p-3 bg-primary-light rounded-xl">
              <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
                <Truck className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-text">{volunteer.name}</p>
                <p className="text-sm text-gray-500">{volunteer.total_deliveries} deliveries</p>
              </div>
              {volunteer.location_live
                ? <span className="flex items-center gap-1 text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded-full"><span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />Live</span>
                : <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full">Location off</span>
              }
            </div>
            {volunteer.phone && (
              <div className="flex items-center gap-2 mt-3 p-3 bg-bg rounded-lg">
                <Phone className="w-4 h-4 text-primary" />
                <span className="text-sm text-text">{volunteer.phone}</span>
              </div>
            )}
          </div>
        )}

        {/* Receiver */}
        {(receiver || organization) && (
          <div className="card p-5">
            <h2 className="font-semibold text-text mb-4 flex items-center gap-2">
              {organization
                ? <><Building2 className="w-5 h-5 text-primary" /> Organization</>
                : <><User className="w-5 h-5 text-primary" /> Receiver</>}
            </h2>
            <div className="space-y-2">
              {organization && (
                <div className="flex items-center gap-3 p-3 bg-primary-light rounded-xl">
                  <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
                    <Building2 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-text">{organization.name}</p>
                    <span className={clsx('badge text-xs', organization.status === 'approved' ? 'badge-green' : 'badge-yellow')}>
                      {organization.status === 'approved' ? '✓ Verified' : 'Pending'}
                    </span>
                  </div>
                </div>
              )}
              {!organization && receiver && (
                <p className="font-semibold text-text">{receiver.full_name}</p>
              )}
              {(organization?.contact_email || receiver?.email) && (
                <div className="flex items-center gap-2 p-3 bg-bg rounded-lg">
                  <Mail className="w-4 h-4 text-primary" />
                  <span className="text-sm text-text">{organization?.contact_email || receiver?.email}</span>
                </div>
              )}
              {(organization?.contact_phone || receiver?.phone) && (
                <div className="flex items-center gap-2 p-3 bg-bg rounded-lg">
                  <Phone className="w-4 h-4 text-primary" />
                  <span className="text-sm text-text">{organization?.contact_phone || receiver?.phone}</span>
                </div>
              )}
              {(organization?.address || receiver?.city) && (
                <div className="flex items-center gap-2 p-3 bg-bg rounded-lg">
                  <MapPin className="w-4 h-4 text-primary" />
                  <span className="text-sm text-text">{organization?.address || receiver?.city}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {!request && (
          <div className="card p-8 text-center">
            <div className="text-4xl mb-3">📭</div>
            <h3 className="font-semibold text-text">No requests yet</h3>
            <p className="text-sm text-gray-500 mt-1">
              Once someone requests this donation, live tracking will appear here.
            </p>
            <p className="text-xs text-gray-400 mt-3">Auto-refreshing every 30 seconds...</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
