import React, { useRef, useState } from 'react'
import { mockApi } from '../services/mockApi'
import { useAuth } from '../context/AuthContext'

export default function UploadModal({ onClose }: { onClose: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [access, setAccess] = useState<Array<{ org: string; canView: boolean; canEdit: boolean }>>([
    { org: 'Company A', canView: true, canEdit: false },
    { org: 'Company B', canView: true, canEdit: true },
    { org: 'Company C', canView: true, canEdit: false }
  ])
  const [busy, setBusy] = useState(false)
  const { user } = useAuth()

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const file = inputRef.current?.files?.[0]
    if (!file || !user) return
    setBusy(true)
    try {
      await mockApi.uploadFile({
        name: file.name,
        size: file.size,
        content: file,
        ownerOrg: user.org,
        uploadedBy: user.name,
        defaultAccess: access
      })
      onClose()
    } catch (err) {
      alert((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const updateAccess = (idx: number, key: 'canView'|'canEdit', val: boolean) => {
    setAccess(prev => prev.map((a, i) => i === idx ? { ...a, [key]: val, canView: key==='canEdit' && val ? true : a.canView } : a))
  }

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <h3>Upload File</h3>
        <form onSubmit={onSubmit}>
          <input ref={inputRef} type="file" required />
          <div className="access-grid">
            {access.map((a, i) => (
              <div className="access-row" key={a.org}>
                <span>{a.org}</span>
                <label>
                  <input type="checkbox" checked={a.canView} onChange={e => updateAccess(i, 'canView', e.target.checked)} /> View
                </label>
                <label>
                  <input type="checkbox" checked={a.canEdit} onChange={e => updateAccess(i, 'canEdit', e.target.checked)} /> Edit
                </label>
              </div>
            ))}
          </div>
          <div className="actions">
            <button type="button" onClick={onClose} disabled={busy}>Cancel</button>
            <button type="submit" disabled={busy}>{busy ? 'Uploading...' : 'Upload'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
