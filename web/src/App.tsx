import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { PageLoader } from './components/ui/LoadingSpinner'
import type { UserRole } from './types'

// ── Public pages ──────────────────────────────────────────────────────────────
import LandingPage        from './pages/public/LandingPage'
import LoginPage          from './pages/public/LoginPage'
import RegisterPage       from './pages/public/RegisterPage'
import ForgotPasswordPage  from './pages/public/ForgotPasswordPage'
import ResetPasswordPage   from './pages/public/ResetPasswordPage'
import FoodListingPage    from './pages/public/FoodListingPage'
import FoodDetailPage     from './pages/public/FoodDetailPage'
import AboutPage          from './pages/public/AboutPage'
import HowItWorksPage     from './pages/public/HowItWorksPage'
import ContactPage        from './pages/public/ContactPage'

// ── Donor ─────────────────────────────────────────────────────────────────────
import DonorDashboard     from './pages/donor/DonorDashboard'
import CreateDonation     from './pages/donor/CreateDonation'
import MyDonations        from './pages/donor/MyDonations'
import DonationTracking   from './pages/donor/DonationTracking'
import IncomingRequests   from './pages/donor/IncomingRequests'

// ── Recipient ─────────────────────────────────────────────────────────────────
import RecipientDashboard     from './pages/recipient/RecipientDashboard'
import MyRequests             from './pages/recipient/MyRequests'
import RecommendationsPage    from './pages/recipient/RecommendationsPage'

// ── NGO ───────────────────────────────────────────────────────────────────────
import NGODashboard       from './pages/ngo/NGODashboard'
import NGOOrganization    from './pages/ngo/NGOOrganization'
import NGORequests        from './pages/ngo/NGORequests'

// ── Volunteer ─────────────────────────────────────────────────────────────────
import VolunteerDashboard from './pages/volunteer/VolunteerDashboard'
import VolunteerTasks     from './pages/volunteer/VolunteerTasks'

// ── Admin ─────────────────────────────────────────────────────────────────────
import AdminDashboard     from './pages/admin/AdminDashboard'
import AdminUsers         from './pages/admin/AdminUsers'
import AdminDonations     from './pages/admin/AdminDonations'
import AdminOrganizations from './pages/admin/AdminOrganizations'
import AdminReports       from './pages/admin/AdminReports'
import AdminAuditLogs     from './pages/admin/AdminAuditLogs'

// ── Shared ────────────────────────────────────────────────────────────────────
import NotificationsPage  from './pages/NotificationsPage'
import ProfilePage        from './pages/ProfilePage'
import ChatPage           from './pages/ChatPage'

// ── Route guards ──────────────────────────────────────────────────────────────
function PrivateRoute({
  children,
  roles,
}: {
  children: JSX.Element
  roles?: UserRole[]
}) {
  const { isAuthenticated, isLoading, user } = useAuth()
  if (isLoading) return <PageLoader />
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (roles && user && !roles.includes(user.role as UserRole)) {
    // Redirect to their own dashboard instead of a blank page
    const fallback: Record<string, string> = {
      donor: '/dashboard/donor',
      recipient: '/dashboard/recipient',
      ngo: '/dashboard/ngo',
      volunteer: '/dashboard/volunteer',
      admin: '/dashboard/admin',
    }
    return <Navigate to={fallback[user.role] || '/'} replace />
  }
  return children
}

function PublicOnlyRoute({ children }: { children: JSX.Element }) {
  const { isAuthenticated, isLoading, user } = useAuth()
  if (isLoading) return <PageLoader />
  if (isAuthenticated && user) {
    const dash: Record<string, string> = {
      donor: '/dashboard/donor',
      recipient: '/dashboard/recipient',
      ngo: '/dashboard/ngo',
      volunteer: '/dashboard/volunteer',
      admin: '/dashboard/admin',
    }
    return <Navigate to={dash[user.role] || '/'} replace />
  }
  return children
}

export default function App() {
  const { isLoading } = useAuth()
  if (isLoading) return <PageLoader />

  return (
    <Routes>
      {/* ── Public ── */}
      <Route path="/"            element={<LandingPage />} />
      <Route path="/food"        element={<FoodListingPage />} />
      <Route path="/food/:id"    element={<FoodDetailPage />} />
      <Route path="/about"       element={<AboutPage />} />
      <Route path="/how-it-works" element={<HowItWorksPage />} />
      <Route path="/contact"     element={<ContactPage />} />

      {/* ── Auth ── */}
      <Route path="/login"           element={<PublicOnlyRoute><LoginPage /></PublicOnlyRoute>} />
      <Route path="/register"        element={<PublicOnlyRoute><RegisterPage /></PublicOnlyRoute>} />
      <Route path="/forgot-password" element={<PublicOnlyRoute><ForgotPasswordPage /></PublicOnlyRoute>} />
      <Route path="/reset-password"  element={<PublicOnlyRoute><ResetPasswordPage /></PublicOnlyRoute>} />

      {/* ── Donor ── */}
      <Route path="/dashboard/donor"
        element={<PrivateRoute roles={['donor']}><DonorDashboard /></PrivateRoute>} />
      <Route path="/dashboard/donor/create"
        element={<PrivateRoute roles={['donor','ngo']}><CreateDonation /></PrivateRoute>} />
      <Route path="/dashboard/donor/donations"
        element={<PrivateRoute roles={['donor']}><MyDonations /></PrivateRoute>} />
      <Route path="/dashboard/donor/donations/:id/track"
        element={<PrivateRoute roles={['donor']}><DonationTracking /></PrivateRoute>} />
      <Route path="/dashboard/donor/requests"
        element={<PrivateRoute roles={['donor']}><IncomingRequests /></PrivateRoute>} />

      {/* ── Recipient ── */}
      <Route path="/dashboard/recipient"
        element={<PrivateRoute roles={['recipient']}><RecipientDashboard /></PrivateRoute>} />
      <Route path="/dashboard/recipient/requests"
        element={<PrivateRoute roles={['recipient']}><MyRequests /></PrivateRoute>} />
      <Route path="/dashboard/recipient/recommendations"
        element={<PrivateRoute roles={['recipient']}><RecommendationsPage /></PrivateRoute>} />

      {/* ── NGO ── */}
      <Route path="/dashboard/ngo"
        element={<PrivateRoute roles={['ngo']}><NGODashboard /></PrivateRoute>} />
      <Route path="/dashboard/ngo/organization"
        element={<PrivateRoute roles={['ngo']}><NGOOrganization /></PrivateRoute>} />
      <Route path="/dashboard/ngo/requests"
        element={<PrivateRoute roles={['ngo']}><NGORequests /></PrivateRoute>} />
      <Route path="/dashboard/ngo/create"
        element={<PrivateRoute roles={['ngo']}><CreateDonation /></PrivateRoute>} />

      {/* ── Volunteer ── */}
      <Route path="/dashboard/volunteer"
        element={<PrivateRoute roles={['volunteer']}><VolunteerDashboard /></PrivateRoute>} />
      <Route path="/dashboard/volunteer/tasks"
        element={<PrivateRoute roles={['volunteer']}><VolunteerTasks /></PrivateRoute>} />

      {/* ── Admin ── */}
      <Route path="/dashboard/admin"
        element={<PrivateRoute roles={['admin']}><AdminDashboard /></PrivateRoute>} />
      <Route path="/dashboard/admin/users"
        element={<PrivateRoute roles={['admin']}><AdminUsers /></PrivateRoute>} />
      <Route path="/dashboard/admin/donations"
        element={<PrivateRoute roles={['admin']}><AdminDonations /></PrivateRoute>} />
      <Route path="/dashboard/admin/organizations"
        element={<PrivateRoute roles={['admin']}><AdminOrganizations /></PrivateRoute>} />
      <Route path="/dashboard/admin/reports"
        element={<PrivateRoute roles={['admin']}><AdminReports /></PrivateRoute>} />
      <Route path="/dashboard/admin/audit"
        element={<PrivateRoute roles={['admin']}><AdminAuditLogs /></PrivateRoute>} />
      <Route path="/dashboard/admin/analytics"
        element={<PrivateRoute roles={['admin']}><AdminDashboard /></PrivateRoute>} />

      {/* ── Shared ── */}
      <Route path="/notifications"
        element={<PrivateRoute><NotificationsPage /></PrivateRoute>} />
      <Route path="/profile"
        element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
      <Route path="/chat"
        element={<PrivateRoute><ChatPage /></PrivateRoute>} />
      <Route path="/chat/:roomId"
        element={<PrivateRoute><ChatPage /></PrivateRoute>} />

      {/* ── Fallback ── */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
