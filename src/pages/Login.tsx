import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Activity, Eye, EyeOff, ShieldCheck } from 'lucide-react'
import type { DemoRole } from '../types'
import { api } from '../services/api'

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  remember: z.boolean(),
})
type FormValues = z.infer<typeof schema>

export default function Login({ onLogin }: { onLogin: (role: DemoRole) => void }) {
  const [showPassword, setShowPassword] = useState(false)
  const [selectedRole, setSelectedRole] = useState<DemoRole>('Nurse')
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: 'nurse@medtrix.demo', password: 'medtrix123', remember: true },
  })

  const submit = handleSubmit(async () => {
    setLoading(true)
    const demoEmails: Record<DemoRole, string> = {
      Administrator: 'admin@medtrix.demo',
      Doctor: 'doctor@medtrix.demo',
      Nurse: 'nurse@medtrix.demo',
    }
    try {
      const response = await api.post('/auth/login', {
        email: demoEmails[selectedRole],
        password: 'medtrix123',
        role: selectedRole,
      })
      localStorage.setItem('medtrix-access-token', response.data.access_token)
    } catch {
      // Phase 1 remains usable as a frontend demonstration without the backend.
    }
    window.setTimeout(() => onLogin(selectedRole), 350)
  })

  return (
    <div className="login-page">
      <section className="login-form-panel">
        <div className="login-brand"><div className="brand-mark"><Activity size={22} /></div><strong>MEDTRIX <span>AI</span></strong></div>
        <div className="login-card">
          <div className="login-heading"><span>SECURE STAFF ACCESS</span><h1>Welcome back</h1><p>Sign in to continue monitoring your patients.</p></div>
          <form onSubmit={submit} noValidate>
            <label>Email address<input {...register('email')} type="email" autoComplete="email" /></label>
            {errors.email && <small className="field-error">{errors.email.message}</small>}
            <label>Password<div className="password-field"><input {...register('password')} type={showPassword ? 'text' : 'password'} autoComplete="current-password" /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password visibility">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
            {errors.password && <small className="field-error">{errors.password.message}</small>}
            <div className="login-options"><label className="check-label"><input {...register('remember')} type="checkbox" />Remember me</label><button type="button" className="text-button">Forgot password?</button></div>
            <div className="demo-role-label">Demonstration role</div>
            <div className="role-picker">
              {(['Administrator', 'Doctor', 'Nurse'] as DemoRole[]).map((role) => (
                <button key={role} type="button" className={selectedRole === role ? 'selected' : ''} onClick={() => setSelectedRole(role)}>{role}</button>
              ))}
            </div>
            <button className="primary-button sign-in" type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</button>
          </form>
          <div className="demo-note"><ShieldCheck size={16} /><span>Demonstration accounts only. No real patient data.</span></div>
        </div>
      </section>
      <section className="login-visual">
        <div className="monitor-visual">
          <div className="monitor-head"><span>Live monitoring</span><b>SIMULATION</b></div>
          <div className="patient-visual"><div className="patient-avatar">ED</div><div><strong>Eleanor Davis</strong><span>P-1001 · ICU 04 · Bed 04</span></div><div className="critical-dot">Critical</div></div>
          <div className="vitals-visual">
            <div><span>Heart rate</span><strong>112 <small>BPM</small></strong><svg viewBox="0 0 220 44"><polyline points="0,28 18,28 25,18 34,34 44,24 62,24 72,8 82,36 92,22 112,22 122,12 132,31 142,24 166,24 176,16 186,27 220,27" /></svg></div>
            <div><span>SpO2</span><strong>91 <small>%</small></strong><b className="trend-down">▼ 2%</b></div>
            <div><span>Blood pressure</span><strong>148/92 <small>mmHg</small></strong><b className="trend-up">▲ 8</b></div>
          </div>
          <div className="ai-explanation"><div className="spark">AI</div><div><strong>Illustrative alert explanation</strong><p>Sustained abnormal trend in multiple simulated vital signs.</p></div></div>
        </div>
        <div className="login-tagline"><strong>Every Signal Matters.</strong><p>Multimodal patient monitoring and early warning.</p></div>
      </section>
    </div>
  )
}
