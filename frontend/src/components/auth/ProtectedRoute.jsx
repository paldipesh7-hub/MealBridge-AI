
import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { apiRequest } from '../../services/api'

function ProtectedRoute({ requiredRole }) {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true)

  const location = useLocation()

  useEffect(() => {
    const verifyUser = async () => {
      const token = localStorage.getItem('mealbridge_token')

      if (!token) {
        setChecking(false)
        return
      }

      try {
        const userData = await apiRequest('/api/v1/users/me', {
          token,
        })

        setUser(userData)
      } catch {
        localStorage.removeItem('mealbridge_token')
        setUser(null)
      } finally {
        setChecking(false)
      }
    }

    verifyUser()
  }, [])

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-sm font-medium text-muted">
          Verifying your account...
        </p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/app" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
