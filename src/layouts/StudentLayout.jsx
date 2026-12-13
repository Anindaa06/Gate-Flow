import { CalendarDays, LogOut, QrCode, ScanLine } from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const links = [
  { to: '/student', label: 'Events', icon: CalendarDays },
  { to: '/student/scan', label: 'Scan ticket', icon: QrCode },
]

export default function StudentLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  async function handleLogout() { await logout(); navigate('/login', { replace: true }) }
  const initials = user.name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()

  return (
    <div className="student-workspace">
      <header className="student-topbar">
        <div className="student-topbar__inner">
          <NavLink className="workspace-brand" to="/student" aria-label="Gate-Flow student home">
            <span className="workspace-brand__mark"><ScanLine size={18} /></span>
            <span>gate<span className="workspace-brand__accent">flow</span></span>
          </NavLink>
          <nav className="student-desktop-nav" aria-label="Student navigation">
            {links.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `student-nav-link ${isActive ? 'is-active' : ''}`}><Icon size={17} />{label}</NavLink>)}
          </nav>
          <div className="student-user"><div className="avatar avatar--blue">{initials}</div><span>{user.name}</span><button className="user-signout" type="button" onClick={handleLogout} aria-label="Sign out"><LogOut size={16} /></button></div>
        </div>
      </header>
      <main className="student-content"><Outlet /></main>
      <nav className="student-bottom-nav" aria-label="Student navigation">
        {links.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `student-bottom-link ${isActive ? 'is-active' : ''}`}><Icon size={20} /><span>{label}</span></NavLink>)}
      </nav>
      <footer className="student-footer">Your campus, all checked in.</footer>
    </div>
  )
}
