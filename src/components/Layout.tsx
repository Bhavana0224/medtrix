import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  Activity, Bell, BedDouble, ChevronDown, ClipboardList,
  LayoutDashboard, LogOut, MessageSquareText, Search, Settings,
  UserRoundCog, FileChartColumn,
} from 'lucide-react'
import type { DemoRole } from '../types'

const links = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/patients', label: 'Patient Monitoring', icon: Activity },
  { to: '/alerts', label: 'Live Alerts', icon: Bell },
  { to: '/wards', label: 'Ward Management', icon: BedDouble },
  { to: '/incidents', label: 'Incident History', icon: ClipboardList },
  { to: '/clinical-assistant', label: 'Clinical Assistant', icon: MessageSquareText },
  { to: '/reports', label: 'Reports & Analytics', icon: FileChartColumn },
]

export default function Layout({ role, onLogout }: { role: DemoRole; onLogout: () => void }) {
  const location = useLocation()
  const current = links.find((link) => location.pathname.startsWith(link.to))?.label ?? 'Settings'

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Activity size={21} strokeWidth={2.4} /></div>
          <div><strong>MEDTRIX</strong><span>AI</span></div>
        </div>
        <div className="hospital-context">
          <div className="context-icon"><BedDouble size={17} /></div>
          <div><small>Hospital</small><strong>St. Mary's Medical</strong></div>
        </div>
        <nav className="side-nav" aria-label="Main navigation">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <Icon size={18} /><span>{label}</span>
              {label === 'Live Alerts' && <b className="nav-count">5</b>}
            </NavLink>
          ))}
          {role === 'Administrator' && (
            <NavLink to="/users" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <UserRoundCog size={18} /><span>User Management</span>
            </NavLink>
          )}
        </nav>
        <NavLink to="/settings" className={({ isActive }) => `nav-item settings-link ${isActive ? 'active' : ''}`}>
          <Settings size={18} /><span>Settings</span>
        </NavLink>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div className="page-crumb"><h1>{current}</h1><span>St. Mary's Medical / {current}</span></div>
          <div className="top-actions">
            <label className="global-search"><Search size={16} /><input placeholder="Search patients, alerts..." /></label>
            <button className="icon-button notification-button" aria-label="Notifications"><Bell size={18} /><i /></button>
            <div className="profile">
              <div className="avatar">{role === 'Doctor' ? 'MP' : role === 'Nurse' ? 'SC' : 'AD'}</div>
              <div><strong>{role === 'Doctor' ? 'Dr. Maya Patel' : role === 'Nurse' ? 'Sarah Collins' : 'Alex Morgan'}</strong><span>{role}</span></div>
              <ChevronDown size={15} />
            </div>
            <button className="icon-button" onClick={onLogout} title="Sign out" aria-label="Sign out"><LogOut size={17} /></button>
          </div>
        </header>
        <main className="main-content"><Outlet /></main>
      </div>
    </div>
  )
}
