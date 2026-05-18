import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Spinner from '../components/ui/Spinner'

export default function ProtectedRoute({ children, role }) {
  const { isAuthenticated, user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-900">
        <Spinner size="lg" />
      </div>
    )
  }

  if (!isAuthenticated) return <Navigate to="/auth" replace />

  // Normalize "user" role to "customer" for backwards compatibility
  const userRole = user?.role === 'user' ? 'customer' : user?.role

  if (role && userRole !== role) {
    const redirect = userRole === 'admin' ? '/admin' : userRole === 'provider' ? '/provider' : '/customer'
    return <Navigate to={redirect} replace />
  }

  return children
}
