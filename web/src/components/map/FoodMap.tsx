import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import type { FoodDonation } from '../../types'
import { Link } from 'react-router-dom'

// Fix default Leaflet icon path in Vite
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const greenIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
})

interface Props {
  donations: FoodDonation[]
  center?: [number, number]
  height?: string
}

export default function FoodMap({ donations, center = [28.6139, 77.2090], height = '400px' }: Props) {
  const mapped = donations.filter(d => d.pickup_lat && d.pickup_lng)

  return (
    <div style={{ height }} className="rounded-xl overflow-hidden border border-gray-200 shadow-sm">
      <MapContainer
        center={center}
        zoom={12}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {mapped.map(d => (
          <Marker
            key={d.id}
            position={[d.pickup_lat!, d.pickup_lng!]}
            icon={greenIcon}
          >
            <Popup>
              <div className="text-sm min-w-[180px]">
                <p className="font-semibold text-text mb-1">{d.category?.icon} {d.title}</p>
                <p className="text-gray-500 text-xs mb-1">{d.quantity} {d.quantity_unit}</p>
                <p className="text-gray-400 text-xs mb-2 line-clamp-2">{d.pickup_address}</p>
                <Link
                  to={`/food/${d.id}`}
                  className="text-xs text-primary font-medium hover:underline"
                >
                  View Details →
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
