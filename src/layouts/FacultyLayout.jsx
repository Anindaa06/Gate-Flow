import { CalendarDays, LayoutDashboard, LogOut, Plus, ScanLine, ShieldCheck } from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const navItems = [
  { to: '/faculty', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/faculty/events/new', label: 'Create event', icon: Plus },
]

export default function FacultyLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  async function handleLogout() { await logout(); navigate('/login', { replace: true }) }
  const initials = user.name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()

  return (
    <div className="workspace faculty-workspace">
      <aside className="workspace-sidebar">
        <NavLink className="workspace-brand" to="/faculty" aria-label="Gate-Flow faculty home">
          <span className="workspace-brand__mark"><ScanLine size={19} /></span>
          <span>gate<span className="workspace-brand__accent">flow</span></span>
        </NavLink>
        <div className="sidebar-section-label">WORKSPACE</div>
        <nav className="sidebar-nav" aria-label="Faculty navigation">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `sidebar-link ${isActive ? 'is-active' : ''}`}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-spacer" />
        <div className="sidebar-help-card">
          <span className="sidebar-help-icon"><ShieldCheck size={17} /></span>
          <strong>Check in with confidence</strong>
          <span>Live attendance, all in one place.</span>
        </div>
        <div className="sidebar-profile">
          <div className="avatar avatar--indigo">{initials}</div>
          <div className="sidebar-profile__copy"><strong>{user.name}</strong><span>Faculty admin</span></div>
          <button className="sidebar-signout" type="button" onClick={handleLogout} aria-label="Sign out"><LogOut size={16} /></button>
        </div>
      </aside>

      <div className="workspace-main">
        <header className="mobile-topbar">
          <NavLink className="workspace-brand" to="/faculty"><span className="workspace-brand__mark"><ScanLine size={18} /></span><span>gate<span className="workspace-brand__accent">flow</span></span></NavLink>
          <div className="mobile-user"><div className="avatar avatar--indigo">{initials}</div><span>Faculty</span><button className="user-signout" type="button" onClick={handleLogout} aria-label="Sign out"><LogOut size={16} /></button></div>
        </header>
        <main className="workspace-content"><Outlet /></main>
        <footer className="workspace-footer"><span>© 2026 Gate-Flow</span><span><CalendarDays size={14} /> Event operations workspace</span></footer>
      </div>
    </div>
  )
}
