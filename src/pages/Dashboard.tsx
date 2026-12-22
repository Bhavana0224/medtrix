import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Activity, AlertTriangle, BedDouble, Bell, RefreshCw, Users } from 'lucide-react'
import { patients } from '../data/patients'
import { PriorityBadge } from '../components/Badges'

const trend = [
  { time: '08:00', heart: 82, spo2: 97 }, { time: '09:00', heart: 84, spo2: 97 },
  { time: '10:00', heart: 81, spo2: 98 }, { time: '11:00', heart: 88, spo2: 96 },
  { time: '12:00', heart: 86, spo2: 97 }, { time: '13:00', heart: 91, spo2: 96 },
]
const priorityData = [
  { name: 'Stable', value: 42, color: '#6DAA8A' }, { name: 'Observation', value: 18, color: '#6998D1' },
  { name: 'Attention', value: 9, color: '#D7A44A' }, { name: 'Critical', value: 3, color: '#C75D69' },
]

export default function Dashboard() {
  const navigate = useNavigate()
  const [ward, setWard] = useState('All wards')
  const [refreshing, setRefreshing] = useState(false)
  const refresh = () => { setRefreshing(true); window.setTimeout(() => setRefreshing(false), 500) }

  const cards = [
    { label: 'Total Patients', value: '72', change: '+4 this week', icon: Users, tone: 'indigo' },
    { label: 'Stable Patients', value: '42', change: '58% of total', icon: Activity, tone: 'green' },
    { label: 'Require Attention', value: '12', change: '+2 since morning', icon: AlertTriangle, tone: 'amber' },
    { label: 'Critical Alerts', value: '3', change: '1 requires review', icon: Bell, tone: 'red' },
    { label: 'Active Devices', value: '68', change: '94% connected', icon: BedDouble, tone: 'blue' },
  ]

  return (
    <div className="page">
      <div className="page-header">
        <div><h2>Hospital Overview</h2><p>Real-time patient monitoring and clinical activity.</p></div>
        <div className="header-actions">
          <span className="date-label">Fri, 18 Dec · 22:24</span>
          <select value={ward} onChange={(e) => setWard(e.target.value)} aria-label="Select ward"><option>All wards</option><option>Cardiology</option><option>Neurology</option><option>General Ward</option></select>
          <button className="icon-button" onClick={refresh} title="Refresh data"><RefreshCw size={16} className={refreshing ? 'spinning' : ''} /></button>
          <span className="simulation-pill"><i />Simulation Mode</span>
        </div>
      </div>

      <section className="stat-grid">
        {cards.map(({ label, value, change, icon: Icon, tone }) => (
          <article className="stat-card" key={label}><div className={`stat-icon ${tone}`}><Icon size={19} /></div><div><span>{label}</span><strong>{value}</strong><small>{change}</small></div></article>
        ))}
      </section>

      <section className="patient-overview card">
        <div className="section-heading"><div><h3>Patient Priority Overview</h3><p>Sorted by highest priority</p></div><button className="secondary-button" onClick={() => navigate('/patients')}>View all patients</button></div>
        <div className="table-wrap"><table>
          <thead><tr><th>Patient</th><th>Ward / Room</th><th>Bed</th><th>Heart Rate</th><th>SpO2</th><th>Blood Pressure</th><th>Resp. Rate</th><th>Priority</th><th>Updated</th><th /></tr></thead>
          <tbody>{patients.map((patient) => (
            <tr key={patient.id} onClick={() => navigate(`/patients/${patient.id}`)}>
              <td><div className="patient-cell"><div className="patient-initials">{patient.name.split(' ').map(n => n[0]).join('')}</div><div><strong>{patient.name}</strong><span>{patient.id}</span></div></div></td>
              <td><strong>{patient.ward}</strong><span className="subtext">{patient.room}</span></td>
              <td>{patient.bed}</td><td className={patient.heartRate > 100 ? 'metric-high' : ''}>{patient.heartRate}<small> bpm</small></td><td className={patient.spo2 < 94 ? 'metric-low' : ''}>{patient.spo2}<small>%</small></td><td>{patient.bloodPressure}</td><td>{patient.respiratoryRate}<small>/min</small></td><td><PriorityBadge priority={patient.priority} /></td><td className="muted">{patient.updated}</td><td><button className="row-action" onClick={(e) => { e.stopPropagation(); navigate(`/patients/${patient.id}`) }}>View</button></td>
            </tr>
          ))}</tbody>
        </table></div>
      </section>

      <section className="analytics-grid">
        <article className="card chart-card"><div className="section-heading"><div><h3>Vital Sign Trends</h3><p>Average readings · simulated</p></div><span className="legend"><i className="blue" />Heart Rate <i className="green" />SpO2</span></div><ResponsiveContainer width="100%" height={210}><AreaChart data={trend}><defs><linearGradient id="heart" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6998D1" stopOpacity={0.25}/><stop offset="95%" stopColor="#6998D1" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#EEF1F7" vertical={false}/><XAxis dataKey="time" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false}/><Tooltip/><Area type="monotone" dataKey="heart" stroke="#6998D1" fill="url(#heart)" strokeWidth={2}/></AreaChart></ResponsiveContainer></article>
        <article className="card chart-card"><div className="section-heading"><div><h3>Patient Priority</h3><p>Current distribution</p></div></div><div className="pie-layout"><ResponsiveContainer width="55%" height={210}><PieChart><Pie data={priorityData} dataKey="value" innerRadius={52} outerRadius={78} paddingAngle={3}>{priorityData.map((entry) => <Cell key={entry.name} fill={entry.color}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer><div className="pie-legend">{priorityData.map((item) => <div key={item.name}><span><i style={{ background: item.color }}/>{item.name}</span><strong>{item.value}</strong></div>)}</div></div></article>
        <article className="card chart-card"><div className="section-heading"><div><h3>Alerts Over Time</h3><p>Last 12 hours</p></div></div><ResponsiveContainer width="100%" height={210}><BarChart data={[{h:'08',v:2},{h:'09',v:4},{h:'10',v:3},{h:'11',v:7},{h:'12',v:5},{h:'13',v:9},{h:'14',v:6},{h:'15',v:8},{h:'16',v:4},{h:'17',v:5},{h:'18',v:3},{h:'19',v:6}]}><CartesianGrid stroke="#EEF1F7" vertical={false}/><XAxis dataKey="h" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false}/><Tooltip/><Bar dataKey="v" fill="#404CB3" radius={[4,4,0,0]} barSize={14}/></BarChart></ResponsiveContainer></article>
      </section>
    </div>
  )
}
