import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function NavBar() {
  const { user, logout } = useAuth()
  const loc = useLocation()

  return (
    <nav className="nav">
      <div className="brand">Collaboration Hub</div>
      <div className="links">
        <Link className={loc.pathname === '/' ? 'active' : ''} to="/">Dashboard</Link>
        <Link className={loc.pathname === '/audit' ? 'active' : ''} to="/audit">Audit</Link>
        {user?.role === 'Admin' && (
          <Link className={loc.pathname === '/admin' ? 'active' : ''} to="/admin">Admin</Link>
        )}
      </div>
      <div className="user">
        <span className="badge role">{user?.role}</span>
        <span>{user?.name} ({user?.org})</span>
        <button onClick={logout}>Logout</button>
      </div>
    </nav>
  )
}
