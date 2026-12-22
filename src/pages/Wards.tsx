const wards = [
  { name:'Cardiology', total:24, occupied:20, available:4, attention:3, critical:2 },
  { name:'General Ward', total:32, occupied:26, available:6, attention:5, critical:1 },
  { name:'Neurology', total:18, occupied:15, available:3, attention:2, critical:1 },
  { name:'Orthopedics', total:20, occupied:17, available:3, attention:4, critical:0 },
  { name:'ICU', total:12, occupied:9, available:3, attention:5, critical:3 },
  { name:'Emergency', total:16, occupied:11, available:5, attention:6, critical:2 },
]
export default function Wards(){return <div className="page"><div className="page-header"><div><h2>Ward Management</h2><p>Bed occupancy and patient distribution across hospital wards.</p></div><button className="primary-button" style={{width:120,height:38}}>Manage wards</button></div><div className="ward-grid">{wards.map(w=><article className="ward-card" key={w.name}><h3>{w.name}</h3><div className="occupancy"><i style={{width:`${(w.occupied/w.total)*100}%`}}/></div><div className="ward-stats"><div><strong>{w.total}</strong><span>Total beds</span></div><div><strong>{w.occupied}</strong><span>Occupied</span></div><div><strong>{w.available}</strong><span>Available</span></div></div><div style={{marginTop:14,display:'flex',gap:7}}><span className="badge priority-attention-required">{w.attention} attention</span><span className="badge priority-critical">{w.critical} critical</span></div></article>)}</div></div>}
