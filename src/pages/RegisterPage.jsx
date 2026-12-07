import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import axiosClient from '../api/axiosClient'
import { useAuth } from '../context/AuthContext'
import { notifyError, notifySuccess } from '../utils/Toast'
import './AuthPages.css'

function RegisterPage() {
  const { isAuthenticated, login } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
  })
  const [submitting, setSubmitting] = useState(false)

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.fullName.trim() || !form.email.trim()) {
      notifyError('Full name and email are required.')
      return
    }

    if (form.password.length < 8) {
      notifyError('Password must be at least 8 characters.')
      return
    }

    if (form.password !== form.confirmPassword) {
      notifyError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      const { data } = await axiosClient.post('/auth/register', {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        // Send null when empty so ASP.NET [Phone] validation accepts optional phone
        phoneNumber: form.phoneNumber.trim() || null,
      })

      login(data)
      notifySuccess('Account created! Welcome to Talabat.')
      navigate('/', { replace: true })
    } catch (err) {
      notifyError(err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="page-container auth-page">
      <section className="auth-card">
        <h1 className="auth-title">Registration</h1>
        <p className="auth-subtitle">Create a new customer account.</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label htmlFor="reg-fullName" className="form-label fw-semibold">
              Full Name
            </label>
            <input
              id="reg-fullName"
              name="fullName"
              type="text"
              className="form-control"
              placeholder="Ahmed Ali"
              value={form.fullName}
              onChange={handleChange}
              maxLength={100}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="reg-email" className="form-label fw-semibold">
              Email
            </label>
            <input
              id="reg-email"
              name="email"
              type="email"
              className="form-control"
              placeholder="name@example.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="reg-phone" className="form-label fw-semibold">
              Phone Number <span className="text-muted fw-normal">(optional)</span>
            </label>
            <input
              id="reg-phone"
              name="phoneNumber"
              type="tel"
              className="form-control"
              placeholder="01012345678"
              value={form.phoneNumber}
              onChange={handleChange}
              maxLength={30}
            />
          </div>

          <div className="mb-3">
            <label htmlFor="reg-password" className="form-label fw-semibold">
              Password
            </label>
            <input
              id="reg-password"
              name="password"
              type="password"
              className="form-control"
              placeholder="At least 8 characters"
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />
          </div>

          <div className="mb-4">
            <label htmlFor="reg-confirm" className="form-label fw-semibold">
              Confirm Password
            </label>
            <input
              id="reg-confirm"
              name="confirmPassword"
              type="password"
              className="form-control"
              placeholder="Re-enter your password"
              value={form.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />
          </div>

          <button
            type="submit"
            className="btn auth-submit-btn"
            disabled={submitting}
          >
            {submitting ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account?{' '}
          <Link to="/login" className="auth-link">
            Login
          </Link>
        </p>
      </section>
    </main>
  )
}

export default RegisterPage