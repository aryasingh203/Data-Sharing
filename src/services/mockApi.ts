// Simple in-memory mock of AWS services: S3 (files), DynamoDB (metadata), AppSync/WebSockets (events)
// NOT FOR PRODUCTION — replace with real AWS SDK/AppSync integration.

type Role = 'Admin' | 'Contributor' | 'Viewer'

export type FileMeta = {
  id: string
  name: string
  ownerOrg: string
  uploadedBy: string
  size: number
  version: number
  lastUpdated: number
  access: Array<{ org: string; canView: boolean; canEdit: boolean }>
}

export type AuditEvent = {
  id: string
  type: 'UPLOAD' | 'UPDATE' | 'DELETE' | 'ACCESS_CHANGE'
  fileId?: string
  actor: string
  org: string
  timestamp: number
  details: string
}

class Realtime extends EventTarget {
  emit(event: string, detail: any) {
    this.dispatchEvent(new CustomEvent(event, { detail }))
  }
}

const rt = new Realtime()

let files: FileMeta[] = []
let audit: AuditEvent[] = []

function addAudit(e: AuditEvent) {
  audit.unshift(e)
  rt.emit('audit', e)
}

export const mockApi = {
  realtime: rt,

  listFiles: async () => {
    await delay(200)
    return [...files]
  },

  listAudit: async () => {
    await delay(150)
    return [...audit]
  },

  uploadFile: async (params: { name: string; size: number; content: Blob; ownerOrg: string; uploadedBy: string; defaultAccess: Array<{ org: string; canView: boolean; canEdit: boolean }> }) => {
    await delay(300)
    const id = cryptoRandomId()
    const meta: FileMeta = {
      id,
      name: params.name,
      ownerOrg: params.ownerOrg,
      uploadedBy: params.uploadedBy,
      size: params.size,
      version: 1,
      lastUpdated: Date.now(),
      access: params.defaultAccess
    }
    files.unshift(meta)
    const ev: AuditEvent = { id: cryptoRandomId(), type: 'UPLOAD', fileId: id, actor: params.uploadedBy, org: params.ownerOrg, timestamp: Date.now(), details: `Uploaded ${params.name}` }
    addAudit(ev)
    rt.emit('files', { action: 'UPLOAD', file: meta })
    return meta
  },

  updateAccess: async (fileId: string, access: FileMeta['access'], actor: { name: string; org: string }) => {
    await delay(200)
    const f = files.find(f => f.id === fileId)
    if (!f) throw new Error('File not found')
    f.access = access
    f.version += 1
    f.lastUpdated = Date.now()
    const ev: AuditEvent = { id: cryptoRandomId(), type: 'ACCESS_CHANGE', fileId: fileId, actor: actor.name, org: actor.org, timestamp: Date.now(), details: 'Access updated' }
    addAudit(ev)
    rt.emit('files', { action: 'UPDATE', file: f })
    return f
  },

  deleteFile: async (fileId: string, actor: { name: string; org: string }) => {
    await delay(200)
    const idx = files.findIndex(f => f.id === fileId)
    if (idx === -1) throw new Error('File not found')
    const [removed] = files.splice(idx, 1)
    const ev: AuditEvent = { id: cryptoRandomId(), type: 'DELETE', fileId, actor: actor.name, org: actor.org, timestamp: Date.now(), details: `Deleted ${removed.name}` }
    addAudit(ev)
    rt.emit('files', { action: 'DELETE', fileId })
    return true
  }
}

function delay(ms: number) { return new Promise(res => setTimeout(res, ms)) }

function cryptoRandomId() {
  if (crypto && 'randomUUID' in crypto) return crypto.randomUUID()
  return Math.random().toString(36).slice(2)
}
