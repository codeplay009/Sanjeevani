import { useEffect, useState } from 'react'
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import { getFirebaseAuth, isFirebaseConfigured } from '../lib/firebase.js'
import AdminSlotEditor from '../components/AdminSlotEditor.jsx'
import './Admin.css'

function AdminDashboard() {
  const [user, setUser] = useState(null)
  const [checkingAuth, setCheckingAuth] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(getFirebaseAuth(), (currentUser) => {
      setUser(currentUser)
      setCheckingAuth(false)
    })

    return unsubscribe
  }, [])

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loggingIn, setLoggingIn] = useState(false)

  async function handleLogin(event) {
    event.preventDefault()
    setLoginError('')
    setLoggingIn(true)

    try {
      await signInWithEmailAndPassword(getFirebaseAuth(), email.trim(), password)
    } catch {
      setLoginError('Invalid email or password.')
    } finally {
      setLoggingIn(false)
    }
  }

  async function handleLogout() {
    await signOut(getFirebaseAuth())
  }

  if (checkingAuth) {
    return <p className="admin-message">Checking access…</p>
  }

  if (!user) {
    return (
      <div className="admin-page">
        <h1>Doctor login</h1>
        <p className="page-intro">
          Sign in to manage clinic availability. Patient accounts are not
          supported.
        </p>

        <form className="admin-login" onSubmit={handleLogin}>
          <label className="admin-field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="username"
              required
            />
          </label>

          <label className="admin-field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </label>

          {loginError && <p className="admin-error">{loginError}</p>}

          <button type="submit" className="btn btn-primary" disabled={loggingIn}>
            {loggingIn ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    )
  }

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <h1>Manage clinic hours</h1>
          <p className="page-intro">
            Signed in as {user.email}. Updates appear on the public availability
            page immediately.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={handleLogout}>
          Sign out
        </button>
      </div>

      <AdminSlotEditor />
    </div>
  )
}

export default function Admin() {
  if (!isFirebaseConfigured()) {
    return (
      <div className="admin-page">
        <h1>Admin</h1>
        <p className="admin-setup-note">
          Firebase is not configured. Add your Firebase environment variables to
          `.env` and create a doctor account in the Firebase console.
        </p>
      </div>
    )
  }

  return <AdminDashboard />
}
