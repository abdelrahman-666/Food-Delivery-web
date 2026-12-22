import { useEffect, useState } from 'react'
import axiosClient from '../api/axiosClient'
import Spinner from '../components/Spinner'
import { useAuth } from '../context/AuthContext'
import { notifyError, notifySuccess } from '../utils/Toast'
import './AuthPages.css'

function ProfilePage() {
  const { updateUser } = useAuth()

  const [profile, setProfile] = useState(null)
  const [fullName, setFullName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  })
  const [changingPassword, setChangingPassword] = useState(false)

  useEffect(() => {
    let cancelled = false

    const loadProfile = async () => {
      try {
        const { data } = await axiosClient.get('/users/me')
        if (cancelled) return
        setProfile(data)
        setFullName(data.fullName || '')
        setPhoneNumber(data.phoneNumber || '')
      } catch (err) {
        if (!cancelled) {
          notifyError(err)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadProfile()
    return () => {
      cancelled = true
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!fullName.trim()) {
      notifyError('Full name is required.')
      return
    }

    setSaving(true)
    try {
      const { data } = await axiosClient.put('/users/me', {
        fullName: fullName.trim(),
        phoneNumber: phoneNumber.trim() || null,
      })

      setProfile(data)
      setFullName(data.fullName || '')
      setPhoneNumber(data.phoneNumber || '')
      updateUser({ fullName: data.fullName })
      notifySuccess('Profile updated successfully!')
    } catch (err) {
      notifyError(err)
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordChange = (e) => {
    const { name, value } = e.target
    setPasswordForm((prev) => ({ ...prev, [name]: value }))
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()

    if (!passwordForm.currentPassword) {
      notifyError('Current password is required.')
      return
    }

    if (!passwordForm.newPassword.trim() || passwordForm.newPassword.length < 8) {
      notifyError('New password must be at least 8 characters.')
      return
    }

    if (passwordForm.newPassword.length > 100) {
      notifyError('New password must be at most 100 characters.')
      return
    }

    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      notifyError('New passwords do not match.')
      return
    }

    if (passwordForm.newPassword === passwordForm.currentPassword) {
      notifyError('New password must be different from your current password.')
      return
    }

    setChangingPassword(true)
    try {
      const { data } = await axiosClient.put('/users/me/password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      })

      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: '',
      })
      notifySuccess(data?.message || 'Password updated successfully!')
    } catch (err) {
      notifyError(err)
    } finally {
      setChangingPassword(false)
    }
  }

  if (loading) {
    return (
      <main className="page-container">
        <Spinner message="Loading your profile..." />
      </main>
    )
  }

  return (
    <main className="page-container auth-page">
      <section className="auth-card profile-card">
        <h1 className="auth-title">User Profile</h1>
        <p className="auth-subtitle">View and update your account details.</p>

        {profile && (
          <div className="profile-meta">
            <div className="profile-meta-row">
              <span className="profile-meta-label">Email</span>
              <span className="profile-meta-value">{profile.email}</span>
            </div>
            <div className="profile-meta-row">
              <span className="profile-meta-label">Role</span>
              <span className="profile-meta-value">{profile.role}</span>
            </div>
            <div className="profile-meta-row">
              <span className="profile-meta-label">Member Since</span>
              <span className="profile-meta-value">
                {new Date(profile.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label htmlFor="profile-fullName" className="form-label fw-semibold">
              Full Name
            </label>
            <input
              id="profile-fullName"
              type="text"
              className="form-control"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              maxLength={100}
              required
            />
          </div>

          <div className="mb-4">
            <label htmlFor="profile-phone" className="form-label fw-semibold">
              Phone Number
            </label>
            <input
              id="profile-phone"
              type="tel"
              className="form-control"
              placeholder="01012345678"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              maxLength={30}
            />
          </div>

          <button
            type="submit"
            className="btn auth-submit-btn"
            disabled={saving}
          >
            {saving ? 'Saving changes...' : 'Save Changes'}
          </button>
        </form>

        <hr className="profile-divider" />

        <h2 className="profile-section-title">Change Password</h2>
        <p className="profile-section-subtitle">
          Enter your current password to set a new one.
        </p>

        <form onSubmit={handlePasswordSubmit} noValidate>
          <div className="mb-3">
            <label htmlFor="profile-currentPassword" className="form-label fw-semibold">
              Current Password
            </label>
            <input
              id="profile-currentPassword"
              name="currentPassword"
              type="password"
              className="form-control"
              placeholder="Enter current password"
              value={passwordForm.currentPassword}
              onChange={handlePasswordChange}
              autoComplete="current-password"
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="profile-newPassword" className="form-label fw-semibold">
              New Password
            </label>
            <input
              id="profile-newPassword"
              name="newPassword"
              type="password"
              className="form-control"
              placeholder="At least 8 characters"
              value={passwordForm.newPassword}
              onChange={handlePasswordChange}
              autoComplete="new-password"
              maxLength={100}
              required
            />
          </div>

          <div className="mb-4">
            <label htmlFor="profile-confirmNewPassword" className="form-label fw-semibold">
              Confirm New Password
            </label>
            <input
              id="profile-confirmNewPassword"
              name="confirmNewPassword"
              type="password"
              className="form-control"
              placeholder="Re-enter your new password"
              value={passwordForm.confirmNewPassword}
              onChange={handlePasswordChange}
              autoComplete="new-password"
              maxLength={100}
              required
            />
          </div>

          <button
            type="submit"
            className="btn auth-submit-btn"
            disabled={changingPassword}
          >
            {changingPassword ? 'Updating password...' : 'Update Password'}
          </button>
        </form>
      </section>
    </main>
  )
}

export default ProfilePage