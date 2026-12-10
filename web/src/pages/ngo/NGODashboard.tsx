import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import DashboardLayout from '../../components/layout/DashboardLayout'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import FoodCard from '../../components/food/FoodCard'
import { foodApi } from '../../api/food'
import { requestsApi } from '../../api/requests'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import type { FoodDonation, FoodRequest } from '../../types'
import { Package, List, Building2, PlusCircle } from 'lucide-react'

export default function NGODashboard() {
  const { user } = useAuth()
  const [donations, setDonations] = useState<FoodDonation[]>([])
  const [requests, setRequests] = useState<FoodRequest[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      foodApi.getDonations({ page: 1, page_size: 6 }),
      requestsApi.getMyRequests({ page: 1 }),
    ]).then(([d, r]) => {
      setDonations(d.data.items)
      setRequests(r.data.items)
    }).finally(() => setLoading(false))
  }, [])

  const handleRequest = async (donationId: number) => {
    try {
      await requestsApi.createRequest({ donation_id: donationId, quantity_requested: 10 })
      toast.success('Bulk request submitted!')
    } catch {}
  }

  if (loading) return <DashboardLayout><div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div></DashboardLayout>

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-text">NGO Dashboard</h1>
            <p className="text-gray-500">Manage food collection and distribution</p>
          </div>
          <div className="flex gap-2">
            <Link to="/dashboard/donor/create" className="btn-primary flex items-center gap-2 text-sm">
              <PlusCircle size={16} /> Donate Food
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Available Donations', value: donations.length, icon: <Package size={20} />, color: 'text-green-600' },
            { label: 'My Requests', value: requests.length, icon: <List size={20} />, color: 'text-blue-600' },
            { label: 'Approved', value: requests.filter(r => r.status === 'approved').length, icon: <Building2 size={20} />, color: 'text-teal-600' },
          ].map(s => (
            <div key={s.label} className="card p-4 text-center">
              <div className={`flex justify-center mb-2 ${s.color}`}>{s.icon}</div>
              <div className="text-2xl font-bold text-text">{s.value}</div>
              <div className="text-xs text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>

        <div>
          <h2 className="font-semibold text-text mb-4">Available Food for Bulk Collection</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {donations.map(d => (
              <FoodCard key={d.id} donation={d} showActions onRequest={handleRequest} />
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
