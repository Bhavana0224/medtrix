import { useState } from 'react'
import { PriorityBadge, StatusBadge } from '../components/Badges'

const alerts = [
  ['A-2048','Eleanor Davis','Cardiology','ICU-04','04','Vital anomaly','Critical','22:18','Sarah Collins','New'],
  ['A-2047','Henry Clark','Orthopedics','O-03','03','Fall detected','Attention Required','22:11','Ava Nelson','Acknowledged'],
  ['A-2046','Robert Wilson','General Ward','GW-12','12','SpO2 trend','Attention Required','21:56','Emma Wright','Escalated'],
  ['A-2045','William Brown','Cardiology','C-06','06','Vitals combination','Observation','21:42','Sarah Collins','Acknowledged'],
  ['A-2044','Sophia Martinez','Neurology','N-08','08','Audio distress','Attention Required','21:20','Liam Baker','Resolved'],
] as const

export default function Alerts() {
  const [filter,setFilter]=useState('All alerts')
  const visible=alerts.filter(a=>filter==='All alerts'||a[9]===filter)
  return <div className="page"><div className="page-header"><div><h2>Live Alerts</h2><p>Active simulated clinical alerts requiring staff action.</p></div></div><div className="summary-grid">{[['Total Alerts','24'],['New Alerts','5'],['Acknowledged','11'],['Critical','3'],['Escalated','2']].map(([l,v])=> <div className="summary-item" key={l}><span>{l}</span><strong>{v}</strong></div>)}</div><div className="toolbar"><select className="filter-select" value={filter} onChange={e=>setFilter(e.target.value)}><option>All alerts</option><option>New</option><option>Acknowledged</option><option>Escalated</option><option>Resolved</option></select><div className="search-actions"><span className="simulation-pill"><i/>Simulation Mode</span></div></div><section className="card table-wrap"><table><thead><tr><th>Alert ID</th><th>Patient</th><th>Location</th><th>Event Type</th><th>Priority</th><th>Triggered</th><th>Assigned To</th><th>Status</th><th/></tr></thead><tbody>{visible.map(a=><tr key={a[0]} className={a[9]==='New'?'alert-row-new':''}><td>{a[0]}</td><td><strong>{a[1]}</strong><span className="subtext">{a[1].split(' ')[0][0]}{a[1].split(' ')[1][0]}</span></td><td><strong>{a[2]}</strong><span className="subtext">{a[3]} · Bed {a[4]}</span></td><td>{a[5]}</td><td><PriorityBadge priority={a[6] as any}/></td><td>{a[7]}</td><td>{a[8]}</td><td><StatusBadge status={a[9] as any}/></td><td><button className="row-action">Review</button></td></tr>)}</tbody></table></section></div>
}
