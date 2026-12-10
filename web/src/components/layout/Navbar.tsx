import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Menu, X, Bell, ChevronDown, LogOut, User, LayoutDashboard } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const DASHBOARD_ROUTES: Record<string, string> = {
  donor: '/dashboard/donor',
  recipient: '/dashboard/recipient',
  ngo: '/dashboard/ngo',
  volunteer: '/dashboard/volunteer',
  admin: '/dashboard/admin',
}

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const dashboardPath = user ? DASHBOARD_ROUTES[user.role] : '/login'

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <span className="font-bold text-xl text-primary">ShareBite</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/food" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors">
              Browse Food
            </Link>
            <Link to="/about" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors">
              About
            </Link>
            <Link to="/how-it-works" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors">
              How It Works
            </Link>

            {isAuthenticated && user ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 text-sm font-medium text-text hover:text-primary"
                >
                  <div className="w-8 h-8 bg-primary-light rounded-full flex items-center justify-center">
                    <span className="text-primary font-semibold text-xs">
                      {user.profile?.full_name?.[0]?.toUpperCase() || user.email[0].toUpperCase()}
                    </span>
                  </div>
                  <span className="hidden lg:block">{user.profile?.full_name || user.email}</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
                    <Link
                      to={dashboardPath}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-primary-light"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <LayoutDashboard className="w-4 h-4" /> Dashboard
                    </Link>
                    <Link
                      to="/profile"
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-primary-light"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <User className="w-4 h-4" /> Profile
                    </Link>
                    <hr className="my-1" />
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="w-4 h-4" /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="btn-ghost text-sm">Login</Link>
                <Link to="/register" className="btn-primary text-sm">Join Free</Link>
              </div>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-primary-light"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 py-4 space-y-3">
          <Link to="/food" className="block text-sm font-medium py-2 text-gray-700" onClick={() => setMobileOpen(false)}>Browse Food</Link>
          <Link to="/about" className="block text-sm font-medium py-2 text-gray-700" onClick={() => setMobileOpen(false)}>About</Link>
          <Link to="/how-it-works" className="block text-sm font-medium py-2 text-gray-700" onClick={() => setMobileOpen(false)}>How It Works</Link>
          {isAuthenticated ? (
            <>
              <Link to={dashboardPath} className="block text-sm font-medium py-2 text-primary" onClick={() => setMobileOpen(false)}>Dashboard</Link>
              <button onClick={handleLogout} className="block w-full text-left text-sm font-medium py-2 text-red-600">Logout</button>
            </>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link to="/login" className="btn-outline flex-1 text-center text-sm" onClick={() => setMobileOpen(false)}>Login</Link>
              <Link to="/register" className="btn-primary flex-1 text-center text-sm" onClick={() => setMobileOpen(false)}>Register</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  )
}
