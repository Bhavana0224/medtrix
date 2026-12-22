import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Activity, Camera, Mic, Search } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { patients } from '../data/patients'
import { PriorityBadge } from '../components/Badges'
import { api } from '../services/api'

export default function Patients() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [priority, setPriority] = useState('All priorities')
  const [liveReadings, setLiveReadings] = useState<Record<string, number>>({})
  const [explanation, setExplanation] = useState('Illustrative rule baseline is ready.')
  const [liveConnected, setLiveConnected] = useState(false)
  const [simulationRunning, setSimulationRunning] = useState(true)
  const filtered = useMemo(() => patients.filter((p) =>
    (priority === 'All priorities' || p.priority === priority) &&
    `${p.name} ${p.id}`.toLowerCase().includes(query.toLowerCase()),
  ), [query, priority])
  const patient = id ? patients.find((p) => p.id === id) : undefined

  useEffect(() => {
    if (!id) return
    api.get(`/patients/${id}/vitals`).then((response) => {
      const latest = response.data[0]
      if (latest) setLiveReadings({
        heartRate: latest.heart_rate,
        spo2: latest.spo2,
        systolic: latest.systolic,
        diastolic: latest.diastolic,
        respiratoryRate: latest.respiratory_rate,
        temperature: latest.temperature,
      })
    }).catch(() => undefined)

    const socketUrl = (import.meta.env.VITE_MEDTRIX_API_URL || 'http://127.0.0.1:8000/api')
      .replace(/^http/, 'ws')
      .replace(/\/api$/, '/api/simulation/ws')
    const socket = new WebSocket(socketUrl)
    socket.onopen = () => setLiveConnected(true)
    socket.onmessage = (event) => {
      const message = JSON.parse(event.data)
      if (message.type === 'vital_update' && message.patient_id === id) {
        setLiveReadings({
          heartRate: message.readings.heart_rate,
          spo2: message.readings.spo2,
          systolic: message.readings.systolic,
          diastolic: message.readings.diastolic,
          respiratoryRate: message.readings.respiratory_rate,
          temperature: message.readings.temperature,
        })
        setExplanation(message.detection.reason)
      }
    }
    socket.onclose = () => setLiveConnected(false)
    return () => socket.close()
  }, [id])

  const toggleSimulation = async () => {
    try {
      await api.post(simulationRunning ? '/simulation/pause' : '/simulation/resume')
      setSimulationRunning(!simulationRunning)
    } catch {
      setSimulationRunning(!simulationRunning)
    }
  }

  if (patient) {
    const heartRate = liveReadings.heartRate ?? patient.heartRate
    const spo2 = liveReadings.spo2 ?? patient.spo2
    const systolic = liveReadings.systolic
    const diastolic = liveReadings.diastolic
    const respiratoryRate = liveReadings.respiratoryRate ?? patient.respiratoryRate
    const temperature = liveReadings.temperature ?? patient.temperature
    const trend = [heartRate-4,heartRate-2,heartRate-3,heartRate+1,heartRate-1,heartRate-2,heartRate,heartRate-1,heartRate+2,heartRate,heartRate+1,heartRate]
    return (
      <div className="page">
        <div className="page-header"><div><button className="text-button" onClick={() => navigate('/patients')}>← All patients</button><h2 style={{marginTop:8}}>{patient.name}</h2><p>{patient.id} · {patient.ward} · Room {patient.room} · Bed {patient.bed}</p></div><button className="primary-button" onClick={toggleSimulation} style={{width:150,height:38}}>{simulationRunning ? 'Pause simulation' : 'Resume simulation'}</button></div>
        <div className="stat-grid">
          {[['Heart Rate',`${heartRate}`,'bpm','red'],['SpO2',`${spo2}`,'%','blue'],['Blood Pressure',systolic ? `${systolic}/${diastolic}` : patient.bloodPressure,'mmHg','indigo'],['Resp. Rate',`${respiratoryRate}`,'/min','green'],['Temperature',`${temperature}`,'°C','amber']].map(([label,value,unit,tone]) => (
            <article className="stat-card" key={label}><div className={`stat-icon ${tone}`}><Activity size={18}/></div><div><span>{label}</span><strong>{value}</strong><small>{unit} · updated 2 min ago</small></div></article>
          ))}
        </div>
        <div className="content-grid">
          <article className="card chart-card" style={{height:330}}><div className="section-heading"><div><h3>Vital Sign Trends</h3><p>Illustrative 15-minute simulated sample</p></div><select className="filter-select"><option>Last 15 minutes</option><option>Last hour</option><option>Last 6 hours</option><option>Last 24 hours</option></select></div><ResponsiveContainer width="100%" height={250}><AreaChart data={trend.map((v,i)=>({time:i,v}))}><CartesianGrid stroke="#EEF1F7" vertical={false}/><XAxis dataKey="time" axisLine={false} tickLine={false}/><YAxis domain={[90,125]} axisLine={false} tickLine={false}/><Tooltip/><Area type="monotone" dataKey="v" stroke="#C75D69" fill="#FBEEF0" strokeWidth={2}/></AreaChart></ResponsiveContainer></article>
          <article className="detail-card"><div className="section-heading"><h3>Monitoring Sources</h3></div><div style={{padding:'0 16px 12px'}}><div className="toggle-row"><span><Activity size={15}/> Vital monitor</span><b style={{color:liveConnected?'#5B9876':'#A0A7BE',fontSize:9}}>{liveConnected?'Live simulation':'Reconnecting'}</b></div><div className="toggle-row"><span><Mic size={15}/> Audio monitoring</span><b style={{color:'#A0A7BE',fontSize:9}}>Disabled</b></div><div className="toggle-row"><span><Camera size={15}/> Camera simulation</span><b style={{color:'#6998D1',fontSize:9}}>Demo feed</b></div><div style={{marginTop:12,padding:10,borderRadius:7,background:'#F7F8FC'}}><strong style={{fontSize:9}}>Why this explanation?</strong><p style={{fontSize:8,color:'#858BA1',lineHeight:1.5}}>{explanation}</p></div></div></article>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="page-header"><div><h2>Patient Monitoring</h2><p>Search and monitor all simulated patients.</p></div><button className="primary-button" style={{width:130,height:38}}>Add patient</button></div>
      <div className="toolbar"><label className="global-search"><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search patient or ID"/></label><select className="filter-select" value={priority} onChange={e=>setPriority(e.target.value)}><option>All priorities</option><option>Critical</option><option>Attention Required</option><option>Observation</option><option>Stable</option></select><div className="search-actions"><span className="simulation-pill"><i/>Simulation Mode</span></div></div>
      <section className="card table-wrap"><table><thead><tr><th>Patient</th><th>Age / Gender</th><th>Ward / Room</th><th>Bed</th><th>Assigned Doctor</th><th>Assigned Nurse</th><th>Priority</th><th>Status</th><th/></tr></thead><tbody>{filtered.map(p=><tr key={p.id} onClick={()=>navigate(`/patients/${p.id}`)}><td><div className="patient-cell"><div className="patient-initials">{p.name.split(' ').map(n=>n[0]).join('')}</div><div><strong>{p.name}</strong><span>{p.id}</span></div></div></td><td>{p.age} / {p.gender}</td><td><strong>{p.ward}</strong><span className="subtext">{p.room}</span></td><td>{p.bed}</td><td>{p.doctor}</td><td>{p.nurse}</td><td><PriorityBadge priority={p.priority}/></td><td><span className="badge status-acknowledged">Monitoring</span></td><td><button className="row-action">View</button></td></tr>)}</tbody></table></section>
    </div>
  )
}
