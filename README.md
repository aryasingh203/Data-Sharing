# Collaboration Hub — Frontend (MERN UI)

A React + Vite + TypeScript frontend for a secure, AWS-powered collaboration hub that supports roles (Admin, Contributor, Viewer), real-time updates, file sharing, access control, and audit logging.

This frontend currently uses a mock in-memory API (`src/services/mockApi.ts`) that simulates AWS S3/DynamoDB/AppSync behavior with real-time events via `EventTarget`.

## Scripts

- `npm run dev` — start dev server at http://localhost:5173
- `npm run build` — build for production
- `npm run preview` — preview production build

## Getting Started

1. Install dependencies
   ```bash
   npm install
   ```
2. Start the dev server
   ```bash
   npm run dev
   ```
3. Open http://localhost:5173 and sign in with any name, org, and role.

## Roles

- Admin — full access, can manage permissions in `Admin` page.
- Contributor — can upload/delete if granted edit access.
- Viewer — read-only access.

## AWS Integration Notes

Replace `src/services/mockApi.ts` with real services:

- Authentication: Amazon Cognito (Hosted UI or custom UI), map Cognito Groups to roles.
- Storage: S3 with SSE-KMS (encryption at rest). Use presigned URLs for upload/download.
- Metadata: DynamoDB table storing file metadata and ACLs (org-level access).
- Real-time: AppSync (GraphQL API) with subscriptions or API Gateway WebSockets.
- Access control: Use IAM roles + Cognito Identity Pools; optionally Lake Formation for cross-account governed access.
- Audit: Stream actions to CloudWatch Logs or Kinesis Firehose -> S3; visualize in QuickSight.

Suggested GraphQL schema (AppSync):

```graphql
 type FileMeta {
   id: ID!
   name: String!
   ownerOrg: String!
   uploadedBy: String!
   size: Int!
   version: Int!
   lastUpdated: AWSDateTime!
   access: [Access!]!
 }
 type Access { org: String!, canView: Boolean!, canEdit: Boolean! }
 type AuditEvent { id: ID!, type: String!, fileId: ID, actor: String!, org: String!, timestamp: AWSDateTime!, details: String! }
 type Query { listFiles: [FileMeta!]!, listAudit: [AuditEvent!]! }
 type Mutation { uploadFile(...): FileMeta!, updateAccess(fileId: ID!, access: [Access!]!): FileMeta!, deleteFile(fileId: ID!): Boolean! }
 type Subscription { onFiles: FileEvent!, onAudit: AuditEvent! }
 type FileEvent { action: String!, file: FileMeta, fileId: ID }
```

## MERN Backend (optional)

While this repo is frontend-only, you can back it with an Express/Node API that proxies to AWS services and handles Cognito JWT verification.

Directory placeholders for a future MERN backend:

- `/server` — Express app
- `/server/routes` — endpoints (auth, files, audit)
- `/server/aws` — AWS SDK clients

## Security

- Do not hardcode secrets.
- Use environment variables (Vite: `import.meta.env`) and a secure secret manager.
- Enforce CORS and CSP in production.

## License

MIT
