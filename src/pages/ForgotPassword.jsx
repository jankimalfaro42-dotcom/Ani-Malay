import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../App.css'

const RAW_BASE = (
  import.meta.env.VITE_API_BASE ||
  'https://api.animalayph.com'
).replace(/\/+$/, '')

const API_BASE = RAW_BASE.endsWith('/api/users')
  ? RAW_BASE
  : RAW_BASE.endsWith('/api')
  ? `${RAW_BASE}/users`
  : `${RAW_BASE}/api/users`

async function parseJsonSafe(response) {
  const text = await response.text()
  try {
    return text ? JSON.parse(text) : {}
  } catch {
    return { message: text || 'Unexpected server response.' }
  }
}

function ForgotPassword() {
  const navigate = useNavigate()

  const [target, setTarget] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const cleanedTarget = target.trim()
    if (!cleanedTarget) {
      setError('Please enter your email or mobile number.')
      return
    }

    try {
      setLoading(true)

      const response = await fetch(`${API_BASE}/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          target: cleanedTarget,
        }),
      })

      const data = await parseJsonSafe(response)

      if (!response.ok) {
        setError(data.message || 'Account not found.')
        return
      }

      sessionStorage.setItem(
        'passwordResetUser',
        JSON.stringify({
          user_id: data.user_id,
          verification_id: data.verification_id || '',
          target: data.target || cleanedTarget,
          dev_otp: data.dev_otp || null,
        })
      )

      navigate('/forgot-password/verify')
    } catch (err) {
      console.error('❌ Forgot password error:', err)
      setError('Unable to connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="my-account-page">
      <div className="account-content-card edit-profile-card">
        <div className="content-heading">
          <h2>Forgot Password</h2>
          <p>
            Enter your registered email address or mobile number to reset your
            password.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email or Mobile Number</label>
            <input
              type="text"
              placeholder="Enter email or mobile number"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              required
            />
          </div>

          {error && <p className="error-message">{error}</p>}

          <div className="edit-profile-actions">
            <button
              type="button"
              className="account-secondary-button"
              onClick={() => navigate('/login')}
            >
              Back to Login
            </button>

            <button
              type="submit"
              className="account-primary-button"
              disabled={loading}
            >
              {loading ? 'Checking...' : 'Continue'}
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}

export default ForgotPassword