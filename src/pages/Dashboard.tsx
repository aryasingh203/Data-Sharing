import { useState } from 'react'
import FileList from '../components/FileList'
import UploadModal from '../components/UploadModal'
import { useAuth } from '../context/AuthContext'

export default function Dashboard() {
  const [showUpload, setShowUpload] = useState(false)
  const { user } = useAuth()
  const canUpload = user?.role === 'Admin' || user?.role === 'Contributor'

  return (
    <div className="container">
      <div className="row">
        <h2>Dashboard</h2>
        {canUpload && <button onClick={() => setShowUpload(true)}>Upload</button>}
      </div>
      <FileList />
      {showUpload && <UploadModal onClose={() => setShowUpload(false)} />}
    </div>
  )
}
