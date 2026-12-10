import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts'
import DashboardLayout from '../../components/layout/DashboardLayout'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { adminApi } from '../../api/admin'
import type { AdminStats } from '../../types'
import {
  Users, Package, Building2, Truck, CheckCircle,
  Clock, ShieldAlert, List, BarChart2, ArrowRight,
} from 'lucide-react'

const COLORS = ['#168B52', '#105C39', '#34d399', '#6ee7b7', '#a7f3d0']

export default function AdminDashboard() {
  const [stats, setStats]           = useState<AdminStats | null>(null)
  const [categoryData, setCategoryData] = useState<any[]>([])
  const [trendData, setTrendData]   = useState<any[]>([])
  const [loading, setLoading]       = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([
      adminApi.getStats(),
      adminApi.getDonationsByCategory(),
      adminApi.getDonationsTrend(),
    ]).then(([s, cat, trend]) => {
      setStats(s.data)
      setCategoryData(cat.data)
      setTrendData(trend.data)
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <DashboardLayout>
      <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
    </DashboardLayout>
  )

  if (!stats) return null

  const statCards = [
    { label: 'Total Users',      value: stats.total_users,       icon: <Users size={22} />,    color: 'text-blue-600 bg-blue-50',    link: '/dashboard/admin/users' },
    { label: 'Donors',           value: stats.total_donors,      icon: <Package size={22} />,  color: 'text-green-600 bg-green-50',  link: '/dashboard/admin/users' },
    { label: 'Recipients',       value: stats.total_recipients,  icon: <Users size={22} />,    color: 'text-teal-600 bg-teal-50',    link: '/dashboard/admin/users' },
    { label: 'NGOs',             value: stats.total_ngos,        icon: <Building2 size={22} />,color: 'text-purple-600 bg-purple-50',link: '/dashboard/admin/organizations' },
    { label: 'Volunteers',       value: stats.total_volunteers,  icon: <Truck size={22} />,    color: 'text-orange-600 bg-orange-50',link: '/dashboard/admin/users' },
    { label: 'Total Donations',  value: stats.total_donations,   icon: <Package size={22} />,  color: 'text-primary bg-primary-light',link: '/dashboard/admin/donations' },
    { label: 'Completed',        value: stats.completed_donations,icon: <CheckCircle size={22} />,color: 'text-green-600 bg-green-50',link: '/dashboard/admin/donations' },
    { label: 'Pending Requests', value: stats.pending_requests,  icon: <Clock size={22} />,    color: 'text-yellow-600 bg-yellow-50',link: '/dashboard/admin/donations' },
    { label: 'Open Reports',     value: stats.open_reports,      icon: <ShieldAlert size={22} />,color: 'text-red-600 bg-red-50',  link: '/dashboard/admin/reports' },
    { label: 'Pending NGOs',     value: stats.pending_ngos,      icon: <Building2 size={22} />,color: 'text-orange-600 bg-orange-50',link: '/dashboard/admin/organizations' },
  ]

  // Admin action panels — big clickable cards
  const actionPanels = [
    {
      title: 'Manage Users',
      desc: `${stats.total_users} registered users. Activate or deactivate accounts.`,
      icon: <Users size={28} className="text-blue-600" />,
      bg: 'bg-blue-50 border-blue-200',
      link: '/dashboard/admin/users',
    },
    {
      title: 'Verify NGOs',
      desc: `${stats.pending_ngos} pending verification. Approve or reject organizations.`,
      icon: <Building2 size={28} className="text-purple-600" />,
      bg: 'bg-purple-50 border-purple-200',
      link: '/dashboard/admin/organizations',
      badge: stats.pending_ngos > 0 ? stats.pending_ngos : null,
    },
    {
      title: 'All Donations',
      desc: `${stats.total_donations} total donations across all statuses.`,
      icon: <Package size={28} className="text-green-600" />,
      bg: 'bg-green-50 border-green-200',
      link: '/dashboard/admin/donations',
    },
    {
      title: 'Reports & Complaints',
      desc: `${stats.open_reports} open reports to review and resolve.`,
      icon: <ShieldAlert size={28} className="text-red-600" />,
      bg: 'bg-red-50 border-red-200',
      link: '/dashboard/admin/reports',
      badge: stats.open_reports > 0 ? stats.open_reports : null,
    },
    {
      title: 'Audit Logs',
      desc: 'View all admin actions and platform activity logs.',
      icon: <List size={28} className="text-gray-600" />,
      bg: 'bg-gray-50 border-gray-200',
      link: '/dashboard/admin/audit',
    },
    {
      title: 'Analytics',
      desc: 'Charts and trends for donations, users and categories.',
      icon: <BarChart2 size={28} className="text-teal-600" />,
      bg: 'bg-teal-50 border-teal-200',
      link: '/dashboard/admin/analytics',
    },
  ]

  return (
    <DashboardLayout>
      <div className="space-y-6">

        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-text">Admin Dashboard</h1>
          <p className="text-gray-500 text-sm">Full platform management and oversight</p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3" data-testid="admin-stats">
          {statCards.map((s) => (
            <Link key={s.label} to={s.link} className="card p-4 hover:shadow-md transition-shadow">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-2 ${s.color}`}>
                {s.icon}
              </div>
              <div className="text-xl font-bold text-text">{s.value}</div>
              <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
            </Link>
          ))}
        </div>

        {/* Action panels — big clear buttons */}
        <div>
          <h2 className="font-semibold text-text mb-3">Admin Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {actionPanels.map((p) => (
              <Link
                key={p.title}
                to={p.link}
                className={`card p-5 border flex items-start gap-4 hover:shadow-md transition-shadow relative ${p.bg}`}
              >
                {p.badge && (
                  <span className="absolute top-3 right-3 bg-red-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">
                    {p.badge}
                  </span>
                )}
                <div className="flex-shrink-0 mt-0.5">{p.icon}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-text">{p.title}</p>
                  <p className="text-sm text-gray-500 mt-0.5 leading-relaxed">{p.desc}</p>
                </div>
                <ArrowRight size={18} className="text-gray-400 flex-shrink-0 mt-1" />
              </Link>
            ))}
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card p-5">
            <h2 className="font-semibold text-text mb-4">Donations by Month</h2>
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#168B52" radius={[4, 4, 0, 0]} name="Donations" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-48 text-gray-400 text-sm">No data yet</div>
            )}
          </div>

          <div className="card p-5">
            <h2 className="font-semibold text-text mb-4">Donations by Category</h2>
            {categoryData.filter(c => c.count > 0).length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={categoryData.filter(c => c.count > 0)}
                    dataKey="count"
                    nameKey="category"
                    cx="50%" cy="50%"
                    outerRadius={80}
                    label={({ category, percent }) =>
                      percent > 0.05 ? `${category} ${(percent * 100).toFixed(0)}%` : ''}
                  >
                    {categoryData.filter(c => c.count > 0).map((_: any, i: number) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-48 text-gray-400 text-sm">No data yet</div>
            )}
          </div>
        </div>

      </div>
    </DashboardLayout>
  )
}
