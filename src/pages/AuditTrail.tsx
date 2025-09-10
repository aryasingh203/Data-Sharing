import { useEffect, useState } from 'react'
import { AuditEvent, mockApi } from '../services/mockApi'

export default function AuditTrail() {
  const [events, setEvents] = useState<AuditEvent[]>([])

  useEffect(() => {
    let mounted = true
    mockApi.listAudit().then(a => mounted && setEvents(a))
    const onAudit = (e: Event) => {
      const detail = (e as CustomEvent<AuditEvent>).detail
      setEvents(prev => [detail, ...prev])
    }
    mockApi.realtime.addEventListener('audit', onAudit)
    return () => { mounted = false; mockApi.realtime.removeEventListener('audit', onAudit) }
  }, [])

  return (
    <div className="container">
      <h2>Audit Trail</h2>
      <div className="card">
        <ul className="audit">
          {events.map(e => (
            <li key={e.id}>
              <span className={`badge ${cls(e.type)}`}>{e.type}</span>
              <span>{new Date(e.timestamp).toLocaleString()}</span>
              <span>{e.actor} ({e.org})</span>
              <span>{e.details}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function cls(t: AuditEvent['type']) {
  switch (t) {
    case 'UPLOAD': return 'success'
    case 'UPDATE': return 'warn'
    case 'DELETE': return 'danger'
    case 'ACCESS_CHANGE': return 'info'
  }
}
