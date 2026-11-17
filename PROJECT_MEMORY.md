
# APN Business OS - Project Memory

## 🏗️ System Architecture
- **Framework**: Next.js 15.5 (App Router), React 19.
- **Styling**: Tailwind CSS, Shadcn UI, Framer Motion.
- **Design Language**: APN Liquid-Glass (High-fidelity translucency, blurs, and glossy reflections).
- **Registry Node (Database)**: Firebase Firestore (Memory-cache optimized for Workstations).
- **Identity Mesh**: Firebase Auth with MFA and OTP protocols.
- **Asset Registry**: Hybrid Mesh (Firebase Storage for Private Docs / cPanel for Public Media).
- **Execution Mesh**: Node.js 20.x, Vercel/Firebase App Hosting.

## 🚀 Core Modules
- **Public Discovery**: Home, About, Team, Services, Industries, Pricing, Portfolio, Blog.
- **Command Hub (Admin)**: 
    - **CRM Mesh**: Client and lead management.
    - **Production Desk**: Project and task orchestration with time-tracking.
    - **Finance Hub**: Invoicing, capital stabilization, and budget telemetry.
    - **CMS Architect**: Real-time management of all public content nodes.
    - **Mail Center**: Multi-account SMTP/IMAP synchronization with zero-trust isolation.
    - **DevOps Monitor**: Infrastructure pulse and domain lifecycle management.
- **Security Kernel**: RBAC permissions mesh, forensic audit logging, and automated threat detection.
- **Licensing Mesh**: Real-time synchronization with the external APN License Platform via HMAC-secured webhooks.

## 💎 Recent Calibrations (Infrastructure & Media)
- **Registry Hardening**: Resolved `An unexpected response was received from the server` by enforcing `experimentalForceLongPolling` and `memoryLocalCache` in the client SDK.
- **Remote Storage Orchestration**: Integrated a high-fidelity cPanel propagation mesh.
    - **Endpoints**: Managed via `managed_content/remote-storage-configuration`.
    - **Secrets**: `CPANEL_REMOTE_API_KEY` (Encrypted in registry + Environment fallback).
    - **Scale Expansion**: Recalibrated to support **20 MB** binary nodes. Next.js body limit set to **25 MB**.
    - **Handshake Verification**: Implemented mandatory post-upload reachability checks (`HEAD` request) to prevent 404 report anomalies.
- **Atmospheric Protocols**: Engineered a dynamic background configuration module.
- **Binary Ingestion Shift**: All public visuals (Logos, Team, Portfolio, Backgrounds) now utilize the remote storage node via `src/app/actions/media-ops.ts`.
- **Server Action Mesh**: FIXED - Resolved Fetch Failed by enforcing server-side propagation and correct multipart stream headers.
- **Portfolio Redesign**: Implemented "Small Length" landscape cards with a 35/65 visual-to-info split.
- **Search Orchestration**: Added an interactive, collapsible query pill to the Portfolio hub.

## 📂 Key Files & Routes
- `src/core/firebase/client.ts`: Canonical client initialization with Workstation stabilization.
- `src/app/actions/remote-storage-management.ts`: Hub for technical endpoint and secret stabilization.
- `src/app/actions/media-ops.ts`: Authoritative kernel for remote binary propagation with reachability verification (Server Action).
- `src/app/api/monitoring/scan/route.ts`: Forensic HTTP/SSL handshake engine.
- `next.config.ts`: Configuration node for server-side limits and CSP protocols.

## 🧪 Test Outcomes
- **Connection Handshake**: SUCCESS - Verified reachability and secret retrieval.
- **Binary Propagation**: SUCCESS - Verified end-to-end stream and remote path stability.
- **Reachability Validation**: SUCCESS - System now detects and reports 404 pathing mismatches during upload.
- **Registry Stability**: SUCCESS - Long-polling and memory-cache active, resolving gRPC workstation hangs.
- **Scale Verification**: 20MB support stabilized in both client and server validation meshes.
- **Server Action Mesh**: FIXED - Resolved Fetch Failed by ensuring logic executes strictly in the server runtime.

## 🛠️ Setup Instructions
1.  **Secret Stabilization**: Set `CPANEL_REMOTE_API_KEY` and Firebase Admin credentials in the hosting environment.
2.  **Encryption Mesh**: Ensure `ENCRYPTION_SECRET` is set for registry-stored secrets.
3.  **Registry Initialization**: Enter endpoints in the Remote Storage Hub and execute "Stabilize Endpoints".
4.  **PHP Optimization (Manual)**: In cPanel MultiPHP INI Editor, set `upload_max_filesize = 20M` and `post_max_size = 25M`.
5.  **CORS Protocol**: Ensure `upload.php` on the remote server allows requests from the application origin and provides the final public URL in its response.

## 🚀 Remaining Steps
- Monitor remote storage latency via DevOps telemetry for large files.
- Finalize production SSL handshake verification for all mapped domains.
