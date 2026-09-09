
# APN WebWorks - Ecosystem Propagation Plan (Deployment)

## 1. Build Architecture
- **Framework**: Next.js 15.5 (App Router)
- **Runtime**: Node.js 20.x
- **Platform**: Firebase App Hosting or AWS Lightsail (Ubuntu 22.04+)
- **Build Command**: `npm run build`
- **Output**: Optimized static/server-side V8 kernel.

## 2. Environment Synchronization
All technical tokens must be synchronized via the Firebase Console (App Hosting > Secrets) or the host shell environment.

### Public Nodes (Environment Variables)
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `NEXT_PUBLIC_ROOT_DOMAIN`: `apnwebworks.ca`

### Restricted Nodes (Secrets)
- `ENCRYPTION_SECRET`: Corporate AES-256 key for secret management.
- `FIREBASE_ADMIN_PRIVATE_KEY`: Privileged service account access.
- `FIREBASE_ADMIN_CLIENT_EMAIL`: Service account identity.
- `FIREBASE_ADMIN_PROJECT_ID`: Target registry ID.
- `STRIPE_SECRET_KEY`: Capital gateway token.
- `STRIPE_WEBHOOK_SECRET`: Webhook handshake verification.
- `SMTP_PASS`: Outbound mail credentials.
- `APN_LICENSE_PLATFORM_URL`: Remote license orchestrator URL.
- `APN_LICENSE_PLATFORM_API_KEY`: Cryptographic handshake token.
- `APN_LICENSE_PLATFORM_WEBHOOK_SECRET`: Webhook verification node.

## 3. Process Management (AWS Lightsail)
The application utilizes **PM2** for production process stabilization.
- **Config**: `ecosystem.config.js`
- **Port**: 3000 (Internal)
- **Logs**: Managed in `/logs` directory.
- **Persistence**: `pm2 save` and `pm2 startup` required for reboot survival.

## 4. Registry & Infrastructure
- **Firestore**: Apply `firestore.rules` and composite indexes as identified in `docs/query-audit.md`.
- **Storage**: Apply `storage.rules` for artifact isolation and size constraints.
- **Authentication**: Ensure Google and Email/Password providers are active in the Identity Mesh. Add all subdomains to "Authorized Domains".

## 5. Domain & SSL
- **DNS**: Managed via Cloudflare. Refer to `docs/dns-propagation-checklist.md` for clinical record mappings.
- **SSL**: Cloudflare "Full (Strict)" mode required.
- **Reverse Proxy**: Nginx handles header propagation and WebSocket upgrades. See `deployment/nginx/apn-business-os.conf`.

## 6. Deployment Protocol
1. **Validation**: Execute `npm run build` locally to verify bundle integrity.
2. **Audit**: Execute `npm run test` to verify business logic and integration mesh.
3. **Propagation**: 
    - (Firebase): Push to `main` branch.
    - (Lightsail): Pull latest main, run `npm build`, and `pm2 reload all`.
4. **Verification**: Confirm registry state via the `/api/monitoring` telemetry node.

## 7. Post-Deployment Pulse
- Perform the clinical verification steps in `docs/production-qa-checklist.md`.
- Verify `/api/monitoring` returns a "Healthy" connectivity handshake.
- Perform a test "Identity Handshake" (Login) to verify the Auth/Firestore link.
- Check Cloud Logging for any anomalous technical exceptions.

---
*Authorized by APN DevOps Kernel • Revision 1.3.1*
