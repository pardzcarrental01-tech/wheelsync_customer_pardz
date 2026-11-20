import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { CarFront } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import ThemeToggle from '../components/ThemeToggle'
import heroImage from '../assets/hero.png'
import PasswordInput from '../components/PasswordInput'
import {
  clearPendingActivation,
  getPendingActivation,
  isNotActivatedError,
  setPendingActivation,
} from '../lib/pendingActivation'

export default function Login() {
  const { signInWithPassword, resendVerification } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  // An account created on this browser that is not activated yet (set by the sign-up page).
  const [pendingEmail, setPendingEmail] = useState(() => location.state?.email || getPendingActivation())
  const [email, setEmail] = useState(() => location.state?.email || getPendingActivation())
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [resending, setResending] = useState(false)
  const [notice, setNotice] = useState(location.state?.notice || '')

  // "Resend activation email" only appears once an account exists that still needs activation:
  // right after signing up, or after the server refused a sign-in because the account is not activated.
  const showResend = Boolean(pendingEmail)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setNotice('')
    setBusy(true)
    const { error } = await signInWithPassword(email, password)
    setBusy(false)
    if (error) {
      if (isNotActivatedError(error.message)) {
        setPendingActivation(email)
        setPendingEmail(email.trim().toLowerCase())
      }
      return setError(error.message)
    }
    clearPendingActivation() // signed in, so the account is activated
    navigate('/')
  }

  async function handleResend() {
    setError('')
    setNotice('')
    setResending(true)
    const { error } = await resendVerification(email || pendingEmail)
    setResending(false)
    if (error) return setError(error.message)
    setNotice('If this account needs activation, a new activation email has been sent. Open it and click Activate my account.')
  }

  return (
    <div className="min-h-screen galaxy-bg login-shell flex flex-col items-center justify-center p-6">
      <div className="absolute top-5 right-5"><ThemeToggle /></div>
      <div className="login-layout w-full max-w-6xl">
        <div className="login-brand-panel" style={{ backgroundImage: `url('/pardz-banner.png'), url(${heroImage})` }} aria-label="Pardz Car Rental" />
        <div className="w-full max-w-sm login-form-column">
        <div className="text-center mb-8">
          <div className="pardz-logo w-14 h-14 mx-auto rounded-2xl flex items-center justify-center text-white mb-4" aria-label="Pardz Car Rental"><CarFront size={30} strokeWidth={2.2} /></div>
          <h1 className="font-display text-2xl font-semibold">Welcome back</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Sign in to book your next ride with Pardz Car Rental.</p>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 flex flex-col gap-4">
          {error && <p className="text-sm px-3 py-2 rounded-lg" style={{ background: 'rgba(251,113,133,0.12)', color: 'var(--danger)' }}>{error}</p>}
          <label className="flex flex-col gap-1 text-sm">Email
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="px-3 py-2.5" placeholder="Email" />
          </label>
          <label className="flex flex-col gap-1 text-sm">Password
            <PasswordInput required value={password} onChange={(e) => setPassword(e.target.value)} className="px-3 py-2.5" placeholder="••••••••" />
          </label>
          <button type="submit" disabled={busy} className="pardz-signin btn-primary py-2.5 mt-2">{busy ? 'Signing in…' : 'Sign in'}</button>
          {notice && <p className="text-sm" role="status" style={{ color: 'var(--success)' }}>{notice}</p>}
          <div className={`flex items-center gap-3 text-sm ${showResend ? 'justify-between' : 'justify-center'}`}>
            <Link to="/forgot-password" style={{ color: 'var(--nebula-3)' }}>Forgot password?</Link>
            {showResend && (
              <button type="button" disabled={resending || !(email.trim() || pendingEmail)} onClick={handleResend} style={{ color: 'var(--nebula-3)' }}>
                {resending ? 'Sending…' : 'Resend activation email'}
              </button>
            )}
          </div>
        </form>

        <p className="text-center text-sm mt-5" style={{ color: 'var(--text-muted)' }}>
          New to WheelSync? <Link to="/signup" style={{ color: 'var(--nebula-3)' }}>Create an account</Link>
        </p>
        </div>
      </div>
    </div>
  )
}
