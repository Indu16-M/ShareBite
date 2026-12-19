import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  LayoutDashboard, PlusCircle, List, Bell, User,
  LogOut, Menu, X, ChevronRight, Package, Users,
  BarChart2, Shield, Truck, Building2, Settings, MessageCircle,
} from 'lucide-react'
import { clsx } from 'clsx'

interface NavItem {
  label: string
  path: string
  icon: React.ReactNode
}

const DONOR_NAV: NavItem[] = [
  { label: 'Dashboard',        path: '/dashboard/donor',           icon: <LayoutDashboard size={18} /> },
  { label: 'Create Donation',  path: '/dashboard/donor/create',    icon: <PlusCircle size={18} /> },
  { label: 'My Donations',     path: '/dashboard/donor/donations', icon: <Package size={18} /> },
  { label: 'Requests',         path: '/dashboard/donor/requests',  icon: <List size={18} /> },
  { label: 'Messages',         path: '/chat',                      icon: <MessageCircle size={18} /> },
  { label: 'Notifications',    path: '/notifications',             icon: <Bell size={18} /> },
  { label: 'Profile',          path: '/profile',                   icon: <User size={18} /> },
]

const RECIPIENT_NAV: NavItem[] = [
  { label: 'Dashboard',          path: '/dashboard/recipient',                      icon: <LayoutDashboard size={18} /> },
  { label: 'Browse Food',        path: '/food',                                     icon: <Package size={18} /> },
  { label: 'AI Recommendations', path: '/dashboard/recipient/recommendations',      icon: <BarChart2 size={18} /> },
  { label: 'My Requests',        path: '/dashboard/recipient/requests',             icon: <List size={18} /> },
  { label: 'Messages',           path: '/chat',                                     icon: <MessageCircle size={18} /> },
  { label: 'Notifications',      path: '/notifications',                            icon: <Bell size={18} /> },
  { label: 'Profile',            path: '/profile',                                  icon: <User size={18} /> },
]

const NGO_NAV: NavItem[] = [
  { label: 'Dashboard',       path: '/dashboard/ngo',              icon: <LayoutDashboard size={18} /> },
  { label: 'Browse Food',     path: '/food',                       icon: <Package size={18} /> },
  { label: 'Create Donation', path: '/dashboard/ngo/create',       icon: <PlusCircle size={18} /> },
  { label: 'Requests',        path: '/dashboard/ngo/requests',     icon: <List size={18} /> },
  { label: 'Organization',    path: '/dashboard/ngo/organization', icon: <Building2 size={18} /> },
  { label: 'Notifications',   path: '/notifications',              icon: <Bell size={18} /> },
  { label: 'Profile',         path: '/profile',                    icon: <User size={18} /> },
]

const VOLUNTEER_NAV: NavItem[] = [
  { label: 'Dashboard',      path: '/dashboard/volunteer',       icon: <LayoutDashboard size={18} /> },
  { label: 'All Tasks',      path: '/dashboard/volunteer/tasks', icon: <Truck size={18} /> },
  { label: 'Notifications',  path: '/notifications',             icon: <Bell size={18} /> },
  { label: 'Profile',        path: '/profile',                   icon: <User size={18} /> },
]

const ADMIN_NAV: NavItem[] = [
  { label: 'Dashboard',       path: '/dashboard/admin',               icon: <LayoutDashboard size={18} /> },
  { label: 'Users',           path: '/dashboard/admin/users',         icon: <Users size={18} /> },
  { label: 'Donations',       path: '/dashboard/admin/donations',     icon: <Package size={18} /> },
  { label: 'Organizations',   path: '/dashboard/admin/organizations', icon: <Building2 size={18} /> },
  { label: 'Reports',         path: '/dashboard/admin/reports',       icon: <Shield size={18} /> },
  { label: 'Audit Logs',      path: '/dashboard/admin/audit',         icon: <List size={18} /> },
  { label: 'Analytics',       path: '/dashboard/admin/analytics',     icon: <BarChart2 size={18} /> },
]

const NAV_MAP: Record<string, NavItem[]> = {
  donor: DONOR_NAV,
  recipient: RECIPIENT_NAV,
  ngo: NGO_NAV,
  volunteer: VOLUNTEER_NAV,
  admin: ADMIN_NAV,
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const navItems = user ? NAV_MAP[user.role] || [] : []

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-gray-100">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-white font-bold">S</span>
          </div>
          <span className="font-bold text-primary">ShareBite</span>
        </Link>
      </div>

      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-light rounded-full flex items-center justify-center">
            <span className="text-primary font-semibold">
              {user?.profile?.full_name?.[0]?.toUpperCase() || 'U'}
            </span>
          </div>
          <div className="min-w-0">
            <p className="font-medium text-sm text-text truncate">
              {user?.profile?.full_name || user?.email}
            </p>
            <p className="text-xs text-primary capitalize">{user?.role}</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-0.5">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            onClick={() => setSidebarOpen(false)}
            className={clsx(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
              location.pathname === item.path
                ? 'bg-primary text-white shadow-sm'
                : 'text-gray-600 hover:bg-primary-light hover:text-primary'
            )}
          >
            {item.icon}
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="p-3 border-t border-gray-100">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-all"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen flex bg-bg">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-gray-100 fixed inset-y-0">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-64 bg-white shadow-xl">
            <SidebarContent />
          </div>
          <div className="flex-1 bg-black/40" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 lg:ml-64">
        {/* Top bar */}
        <div className="bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-3">
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-primary-light"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={20} />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="font-semibold text-text truncate">
              {navItems.find((n) => n.path === location.pathname)?.label || 'Dashboard'}
            </h1>
          </div>
        </div>

        {/* Page content */}
        <main className="p-4 sm:p-6">{children}</main>
      </div>
    </div>
  )
}
