# APN WebWorks - Ecosystem Propagation Plan (Deployment)

## 1. Build Architecture
- **Framework**: Next.js 15.5 (App Router)
- **Runtime**: Node.js 20.x
- **Platform**: Firebase App Hosting
- **Build Command**: `npm run build`
- **Output**: Optimized static/server-side V8 kernel.

## 2. Environment Synchronization
All technical tokens must be synchronized via the Firebase Console (App Hosting > Secrets).

### Public Nodes (Environment Variables)
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`

### Restricted Nodes (Secrets)
- `ENCRYPTION_SECRET`: Corporate AES-256 key for secret management.
- `FIREBASE_ADMIN_PRIVATE_KEY`: Privileged service account access.
- `FIREBASE_ADMIN_CLIENT_EMAIL`: Service account identity.
- `FIREBASE_ADMIN_PROJECT_ID`: Target registry ID.
- `STRIPE_SECRET_KEY`: Capital gateway token.
- `STRIPE_WEBHOOK_SECRET`: Webhook handshake verification.
- `SMTP_PASS`: Outbound mail credentials.

## 3. Registry & Infrastructure
- **Firestore**: Apply `firestore.rules` and composite indexes as identified in `docs/query-audit.md`.
- **Storage**: Apply `storage.rules` for artifact isolation and size constraints.
- **Authentication**: Ensure Google and Email/Password providers are active in the Identity Mesh.

## 4. Domain & SSL
- **DNS**: Managed via Google Cloud DNS or designated registrar.
- **SSL**: Automatic TLS termination via Firebase edge nodes.
- **Preload**: HSTS preloading active for the root domain.

## 5. Deployment Protocol
1. **Validation**: Execute `npm run build` locally to verify bundle integrity.
2. **Audit**: Execute `npm run test` to verify business logic and integration mesh.
3. **Propagation**: Push to `main` branch to trigger the automated App Hosting build cycle.
4. **Verification**: Confirm registry state via the `/api/monitoring` telemetry node.

## 6. Rollback & Recovery
- **Standard**: Revert git head to the previous stable commit on the `main` branch.
- **Immediate**: Utilize the Firebase App Hosting dashboard to "Rollback" to the previous verified release.

## 7. Post-Deployment Pulse
- Verify `/api/monitoring` returns a "Healthy" connectivity handshake.
- Perform a test "Identity Handshake" (Login) to verify the Auth/Firestore link.
- Check Cloud Logging for any anomalous technical exceptions.

---
*Authorized by APN DevOps Kernel • Revision 1.0.0*
