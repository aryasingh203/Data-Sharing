import { useEffect, useState } from 'react'
import { FileMeta, mockApi } from '../services/mockApi'
import { useAuth } from '../context/AuthContext'

export default function Admin() {
  const [files, setFiles] = useState<FileMeta[]>([])
  const [selected, setSelected] = useState<FileMeta | null>(null)
  const { user } = useAuth()

  useEffect(() => {
    mockApi.listFiles().then(setFiles)
  }, [])

  const onSelect = (id: string) => setSelected(files.find(f => f.id === id) || null)

  const updateAccess = async () => {
    if (!selected || !user) return
    try {
      await mockApi.updateAccess(selected.id, selected.access, { name: user.name, org: user.org })
      alert('Access updated')
    } catch (e) { alert((e as Error).message) }
  }

  const toggle = (org: string, key: 'canView'|'canEdit') => {
    if (!selected) return
    const next = selected.access.map(a => a.org === org ? { ...a, [key]: !a[key], canView: key==='canEdit' && !a.canView ? true : a.canView } : a)
    setSelected({ ...selected, access: next })
  }

  return (
    <div className="container">
      <h2>Admin — Access Control</h2>
      <div className="grid-2">
        <div className="card">
          <h3>Files</h3>
          <ul className="list">
            {files.map(f => (
              <li key={f.id} className={selected?.id === f.id ? 'active' : ''} onClick={() => onSelect(f.id)}>
                {f.name} <span className="muted">({f.ownerOrg})</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h3>Permissions</h3>
          {!selected && <p>Select a file to manage access.</p>}
          {selected && (
            <div>
              <p><strong>{selected.name}</strong> — v{selected.version}</p>
              {selected.access.map(a => (
                <div key={a.org} className="access-row">
                  <span>{a.org}</span>
                  <label>
                    <input type="checkbox" checked={a.canView} onChange={() => toggle(a.org, 'canView')} /> View
                  </label>
                  <label>
                    <input type="checkbox" checked={a.canEdit} onChange={() => toggle(a.org, 'canEdit')} /> Edit
                  </label>
                </div>
              ))}
              <button onClick={updateAccess}>Save Changes</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
