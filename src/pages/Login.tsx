import { FormEvent, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useLocation, useNavigate } from 'react-router-dom'

export default function Login() {
  const { login } = useAuth()
  const [name, setName] = useState('Alice')
  const [org, setOrg] = useState('Company A')
  const [role, setRole] = useState<'Admin'|'Contributor'|'Viewer'>('Contributor')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const location = useLocation() as any

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setTimeout(() => {
      login(name, org, role)
      const to = location.state?.from?.pathname || '/'
      navigate(to, { replace: true })
    }, 300)
  }

  return (
    <div className="center">
      <div className="card" style={{ minWidth: 360 }}>
        <h2>Sign In</h2>
        <form onSubmit={onSubmit}>
          <label>Name
            <input value={name} onChange={e => setName(e.target.value)} required />
          </label>
          <label>Organization
            <select value={org} onChange={e => setOrg(e.target.value)}>
              <option>Company A</option>
              <option>Company B</option>
              <option>Company C</option>
            </select>
          </label>
          <label>Role
            <select value={role} onChange={e => setRole(e.target.value as any)}>
              <option>Admin</option>
              <option>Contributor</option>
              <option>Viewer</option>
            </select>
          </label>
          <button type="submit" disabled={busy}>{busy ? 'Signing in...' : 'Sign In'}</button>
        </form>
      </div>
    </div>
  )
}
