import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Patients from './pages/Patients'
import Alerts from './pages/Alerts'
import Wards from './pages/Wards'
import Incidents from './pages/Incidents'
import Reports from './pages/Reports'
import Assistant from './pages/Assistant'
import UserManagement from './pages/UserManagement'
import Settings from './pages/Settings'
import type { DemoRole } from './types'

function App() {
  const [role, setRole] = useState<DemoRole | null>(() => {
    return (localStorage.getItem('medtrix-demo-role') as DemoRole) || null
  })
  const navigate = useNavigate()

  const login = (nextRole: DemoRole) => {
    localStorage.setItem('medtrix-demo-role', nextRole)
    setRole(nextRole)
    navigate('/dashboard')
  }

  const logout = () => {
    localStorage.removeItem('medtrix-demo-role')
    setRole(null)
    navigate('/login')
  }

  return (
    <Routes>
      <Route path="/login" element={<Login onLogin={login} />} />
      <Route element={role ? <Layout role={role} onLogout={logout} /> : <Navigate to="/login" replace />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/patients" element={<Patients />} />
        <Route path="/patients/:id" element={<Patients />} />
        <Route path="/alerts" element={<Alerts />} />
        <Route path="/wards" element={<Wards />} />
        <Route path="/incidents" element={<Incidents />} />
        <Route path="/clinical-assistant" element={<Assistant />} />
        <Route path="/reports" element={<Reports />} />
        {role === 'Administrator' && <Route path="/users" element={<UserManagement />} />}
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to={role ? '/dashboard' : '/login'} replace />} />
    </Routes>
  )
}

export default App
