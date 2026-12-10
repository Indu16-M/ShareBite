import { clsx } from 'clsx'
import type { DonationStatus, RequestStatus } from '../../types'

const donationColors: Record<DonationStatus, string> = {
  available: 'bg-green-100 text-green-700',
  requested: 'bg-blue-100 text-blue-700',
  approved: 'bg-teal-100 text-teal-700',
  rejected: 'bg-red-100 text-red-700',
  assigned: 'bg-purple-100 text-purple-700',
  pickup_in_progress: 'bg-orange-100 text-orange-700',
  collected: 'bg-cyan-100 text-cyan-700',
  delivered: 'bg-indigo-100 text-indigo-700',
  completed: 'bg-primary-light text-primary-dark',
  expired: 'bg-gray-100 text-gray-500',
  cancelled: 'bg-red-50 text-red-400',
}

const requestColors: Record<RequestStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  cancelled: 'bg-gray-100 text-gray-500',
  collected: 'bg-cyan-100 text-cyan-700',
  completed: 'bg-primary-light text-primary-dark',
}

export function DonationStatusBadge({ status }: { status: DonationStatus }) {
  return (
    <span className={clsx('badge capitalize', donationColors[status])}>
      {status.replace(/_/g, ' ')}
    </span>
  )
}

export function RequestStatusBadge({ status }: { status: RequestStatus }) {
  return (
    <span className={clsx('badge capitalize', requestColors[status])}>
      {status}
    </span>
  )
}
