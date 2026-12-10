import { Link } from 'react-router-dom'
import { MapPin, Clock, Users, Leaf } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import type { FoodDonation } from '../../types'
import { DonationStatusBadge } from '../ui/StatusBadge'

interface Props {
  donation: FoodDonation
  showActions?: boolean
  onRequest?: (id: number) => void
}

export default function FoodCard({ donation, showActions, onRequest }: Props) {
  const deadline = new Date(donation.collection_deadline)
  const isUrgent = deadline.getTime() - Date.now() < 6 * 60 * 60 * 1000 // 6 hours

  return (
    <div className="card hover:shadow-md transition-shadow duration-200 group">
      {/* Image */}
      <div className="relative h-48 bg-primary-light overflow-hidden">
        {donation.food_image_url ? (
          <img
            src={donation.food_image_url}
            alt={donation.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">
            {donation.category?.icon || '🍽️'}
          </div>
        )}
        <div className="absolute top-2 left-2 flex gap-1.5">
          <DonationStatusBadge status={donation.status} />
          {donation.is_vegetarian && (
            <span className="badge bg-green-500 text-white">
              <Leaf className="w-3 h-3 mr-1" /> Veg
            </span>
          )}
          {isUrgent && !donation.is_expired && (
            <span className="badge bg-red-500 text-white animate-pulse">Urgent</span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-1">
          <h3 className="font-semibold text-text line-clamp-1 flex-1">{donation.title}</h3>
        </div>
        <p className="text-xs text-primary font-medium mb-2">
          {donation.category?.name}
        </p>
        {donation.description && (
          <p className="text-sm text-gray-500 line-clamp-2 mb-3">{donation.description}</p>
        )}

        <div className="space-y-1.5 text-sm text-gray-600">
          <div className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-primary flex-shrink-0" />
            <span>{donation.quantity} {donation.quantity_unit}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-primary flex-shrink-0" />
            <span className="line-clamp-1">{donation.pickup_address}</span>
          </div>
          <div className={`flex items-center gap-1.5 ${isUrgent ? 'text-red-500' : ''}`}>
            <Clock className="w-3.5 h-3.5 flex-shrink-0" />
            <span>
              Collect by{' '}
              {formatDistanceToNow(deadline, { addSuffix: true })}
            </span>
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <Link
            to={`/food/${donation.id}`}
            className="flex-1 text-center btn-outline text-sm py-2"
          >
            View Details
          </Link>
          {showActions && donation.status === 'available' && onRequest && (
            <button
              onClick={() => onRequest(donation.id)}
              className="flex-1 btn-primary text-sm py-2"
            >
              Request
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
