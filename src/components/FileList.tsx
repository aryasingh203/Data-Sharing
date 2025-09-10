import { useEffect, useState } from 'react'
import { FileMeta, mockApi } from '../services/mockApi'
import AccessBadge from './AccessBadge'
import { useAuth } from '../context/AuthContext'

export default function FileList() {
  const [files, setFiles] = useState<FileMeta[]>([])
  const { user } = useAuth()

  useEffect(() => {
    let mounted = true
    mockApi.listFiles().then(f => mounted && setFiles(f))
    const onEvent = (e: Event) => {
      const detail = (e as CustomEvent).detail
      if (detail.action === 'UPLOAD') setFiles(prev => [detail.file, ...prev])
      if (detail.action === 'UPDATE') setFiles(prev => prev.map(f => f.id === detail.file.id ? detail.file : f))
      if (detail.action === 'DELETE') setFiles(prev => prev.filter(f => f.id !== detail.fileId))
    }
    mockApi.realtime.addEventListener('files', onEvent)
    return () => { mounted = false; mockApi.realtime.removeEventListener('files', onEvent) }
  }, [])

  const canEdit = (f: FileMeta) => {
    if (user?.role === 'Admin') return true
    if (user?.role === 'Contributor') {
      return !!f.access.find(a => a.org === user.org && a.canEdit)
    }
    return false
  }

  const canView = (f: FileMeta) => {
    if (user?.role === 'Admin') return true
    return !!f.access.find(a => a.org === user?.org && (a.canView || a.canEdit))
  }

  const handleDelete = async (id: string) => {
    if (!user) return
    if (!confirm('Delete this file?')) return
    try {
      await mockApi.deleteFile(id, { name: user.name, org: user.org })
    } catch (e) {
      alert((e as Error).message)
    }
  }

  const visible = files.filter(canView)

  return (
    <div className="card">
      <h3>Shared Files</h3>
      {visible.length === 0 && <p>No files yet.</p>}
      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Owner</th>
            <th>Access</th>
            <th>Version</th>
            <th>Updated</th>
            <th style={{ textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {visible.map(f => (
            <tr key={f.id}>
              <td>{f.name}</td>
              <td>{f.ownerOrg}</td>
              <td style={{ display: 'flex', gap: 4 }}>
                {f.access.map(a => (
                  <span key={a.org} className="chip">
                    {a.org}: <AccessBadge canView={a.canView} canEdit={a.canEdit} />
                  </span>
                ))}
              </td>
              <td>{f.version}</td>
              <td>{new Date(f.lastUpdated).toLocaleString()}</td>
              <td style={{ textAlign: 'right' }}>
                {canEdit(f) && (
                  <button className="danger" onClick={() => handleDelete(f.id)}>Delete</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
