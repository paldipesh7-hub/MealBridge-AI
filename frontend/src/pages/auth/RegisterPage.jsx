
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Leaf,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  Store,
  HeartHandshake,
  CheckCircle2,
} from 'lucide-react'

import { apiRequest } from '../../services/api'

function RegisterPage() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'donor',
  })

  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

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

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (formData.password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    try {
      setLoading(true)

      await apiRequest('/api/v1/users/register', {
        method: 'POST',
        body: {
          full_name: formData.full_name,
          email: formData.email,
          phone: formData.phone || null,
          password: formData.password,
          role: formData.role,
        },
      })

      navigate('/login', {
        state: {
          message: 'Account created successfully! Please log in.',
        },
      })
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.')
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
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-forest-800 hover:text-mint-500"
            >
              Log in
            </Link>
          </p>

        </div>
      </header>

      {/* Registration form */}
      <main className="flex min-h-[calc(100vh-73px)] items-center justify-center px-4 py-12">

        <div className="w-full max-w-md">

          <div className="mb-8 text-center">

            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-100 text-forest-800">
              <Leaf size={28} />
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-heading">
              Create your account
            </h1>

            <p className="mt-2 text-sm text-muted">
              Join MealBridge AI and help give surplus food a destination.
            </p>

          </div>

          <div className="rounded-2xl border border-border bg-white p-6 shadow-sm sm:p-8">

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Account type */}
              <fieldset>
                <legend className="mb-3 block text-sm font-semibold text-heading">
                  I want to join as
                </legend>

                <div className="grid grid-cols-2 gap-3">

                  {/* Donor */}
                  <label
                    className={`relative cursor-pointer rounded-xl border p-4 transition ${
                      formData.role === 'donor'
                        ? 'border-forest-800 bg-sage-100 ring-2 ring-sage-200'
                        : 'border-border bg-white hover:border-sage-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value="donor"
                      checked={formData.role === 'donor'}
                      onChange={handleChange}
                      className="sr-only"
                    />

                    <div className="flex items-start justify-between">
                      <Store
                        size={23}
                        className="text-forest-800"
                      />

                      {formData.role === 'donor' && (
                        <CheckCircle2
                          size={18}
                          className="text-forest-800"
                        />
                      )}
                    </div>

                    <p className="mt-3 text-sm font-semibold text-heading">
                      Food Donor
                    </p>

                    <p className="mt-1 text-xs leading-5 text-muted">
                      I have surplus food to donate.
                    </p>
                  </label>

                  {/* Recipient */}
                  <label
                    className={`relative cursor-pointer rounded-xl border p-4 transition ${
                      formData.role === 'recipient'
                        ? 'border-forest-800 bg-sage-100 ring-2 ring-sage-200'
                        : 'border-border bg-white hover:border-sage-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value="recipient"
                      checked={formData.role === 'recipient'}
                      onChange={handleChange}
                      className="sr-only"
                    />

                    <div className="flex items-start justify-between">
                      <HeartHandshake
                        size={23}
                        className="text-forest-800"
                      />

                      {formData.role === 'recipient' && (
                        <CheckCircle2
                          size={18}
                          className="text-forest-800"
                        />
                      )}
                    </div>

                    <p className="mt-3 text-sm font-semibold text-heading">
                      NGO / Recipient
                    </p>

                    <p className="mt-1 text-xs leading-5 text-muted">
                      I want to receive surplus food.
                    </p>
                  </label>

                </div>
              </fieldset>

              {/* Full name */}
              <div>
                <label
                  htmlFor="full_name"
                  className="mb-2 block text-sm font-medium text-heading"
                >
                  Full name
                </label>

                <input
                  id="full_name"
                  name="full_name"
                  type="text"
                  value={formData.full_name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  minLength={2}
                  maxLength={150}
                  autoComplete="name"
                  className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm outline-none transition focus:border-forest-700 focus:ring-2 focus:ring-sage-200"
                />
              </div>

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

              {/* Phone */}
              <div>
                <label
                  htmlFor="phone"
                  className="mb-2 block text-sm font-medium text-heading"
                >
                  Phone number <span className="text-muted">(Optional)</span>
                </label>

                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter your phone number"
                  maxLength={20}
                  autoComplete="tel"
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
                    placeholder="Create a password"
                    required
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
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

              {/* Confirm password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-medium text-heading"
                >
                  Confirm password
                </label>

                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Enter your password again"
                  required
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm outline-none transition focus:border-forest-700 focus:ring-2 focus:ring-sage-200"
                />
              </div>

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
                    Creating account...
                  </>
                ) : (
                  <>
                    Create account
                    <ArrowRight size={18} />
                  </>
                )}
              </button>

            </form>

            <p className="mt-6 text-center text-xs leading-5 text-muted">
              By creating an account, you agree to use MealBridge AI
              responsibly and provide accurate information.
            </p>

          </div>

          <p className="mt-6 text-center text-xs text-muted">
            © {new Date().getFullYear()} MealBridge AI. All rights reserved.
          </p>

        </div>

      </main>
    </div>
  )
}

export default RegisterPage
