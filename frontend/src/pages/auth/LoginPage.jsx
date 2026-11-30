
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Leaf, Eye, EyeOff, ArrowRight, LoaderCircle } from 'lucide-react'
import { apiRequest } from '../../services/api'

function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const successMessage = location.state?.message

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    try {
      setLoading(true)

      const data = await apiRequest('/api/v1/users/login', {
        method: 'POST',
        body: formData,
      })

      // Save the authentication token
      localStorage.setItem('mealbridge_token', data.access_token)

      // Navigate to the dashboard
      navigate('/app', { replace: true })
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">

      {/* Header */}
      <header className="border-b border-border bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">

          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-900 text-white">
              <Leaf size={22} />
            </div>

            <span className="text-lg font-bold tracking-tight text-forest-950">
              MealBridge <span className="text-mint-500">AI</span>
            </span>
          </Link>

          <p className="text-sm text-body">
            New to MealBridge?{' '}
            <Link
              to="/register"
              className="font-semibold text-forest-800 hover:text-mint-500"
            >
              Create account
            </Link>
          </p>

        </div>
      </header>

      {/* Login form */}
      <main className="flex min-h-[calc(100vh-73px)] items-center justify-center px-4 py-12">

        <div className="w-full max-w-md">

          <div className="mb-8 text-center">

            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-100 text-forest-800">
              <Leaf size={28} />
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-heading">
              Welcome back
            </h1>

            <p className="mt-2 text-sm text-muted">
              Log in to continue making a difference with MealBridge AI.
            </p>

          </div>

          <div className="rounded-2xl border border-border bg-white p-6 shadow-sm sm:p-8">

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-heading"
                >
                  Email address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm outline-none transition focus:border-forest-700 focus:ring-2 focus:ring-sage-200"
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-heading"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    required
                    autoComplete="current-password"
                    className="w-full rounded-xl border border-border bg-white px-4 py-3 pr-12 text-sm outline-none transition focus:border-forest-700 focus:ring-2 focus:ring-sage-200"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-forest-800"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              {/* Registration success message */}
              {successMessage && (
                <div
                  role="status"
                  className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
                >
                  {successMessage}
                </div>
              )}

              {/* Error message */}
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              {/* Submit button */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest-900 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-forest-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    Logging in...
                  </>
                ) : (
                  <>
                    Log in
                    <ArrowRight size={18} />
                  </>
                )}
              </button>

            </form>

            <div className="mt-6 border-t border-border pt-6 text-center">
              <p className="text-sm text-muted">
                Don't have an account yet?{' '}
                <Link
                  to="/register"
                  className="font-semibold text-forest-800 hover:text-mint-500"
                >
                  Sign up
                </Link>
              </p>
            </div>

          </div>

          <p className="mt-6 text-center text-xs text-muted">
            © {new Date().getFullYear()} MealBridge AI. All rights reserved.
          </p>

        </div>

      </main>
    </div>
  )
}

export default LoginPage
