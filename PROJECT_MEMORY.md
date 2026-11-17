
# APN Business OS - Project Memory

## 🏗️ System Architecture
- **Framework**: Next.js 15.5 (App Router), React 19.
- **Styling**: Tailwind CSS, Shadcn UI, Framer Motion.
- **Design Language**: APN Liquid-Glass (High-fidelity translucency, blurs, and glossy reflections).
- **Registry Node (Database)**: Firebase Firestore (Memory-cache optimized).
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
- **Remote Storage Orchestration**: Integrated a high-fidelity cPanel propagation mesh.
    - **Endpoints**: Managed via `managed_content/remote-storage-configuration`.
    - **Secrets**: `CPANEL_REMOTE_API_KEY` (Encrypted in registry + Environment fallback).
    - **Fields**: `publicBaseUrl`, `uploadEndpoint`, `downloadEndpoint`, `publicMediaPath`, `privateStoragePath`.
- **Atmospheric Protocols**: Engineered a dynamic background configuration module.
    - **Registry**: `ManagedContentNode.metadata.backgroundConfig`.
    - **Parameters**: `type` (gradient|image), `imageUrl`, `showDots`, `overlayOpacity`.
- **Binary Ingestion Shift**: All public visuals (Logos, Team, Portfolio, Backgrounds) now utilize the remote storage node via `src/app/actions/media-ops.ts`.
- **Portfolio Redesign**: Implemented "Small Length" landscape cards (180px height) with a 35/65 visual-to-info split and sequential indexing.
- **Search Orchestration**: Added an interactive, collapsible query pill to the Portfolio hub.
- **Registry Hardening**: Resolved serialization anomalies (`{}` fallback) by enforcing deep-recursive POJO conversion for Firestore nodes.
- **Bug Fix**: Resolved `ReferenceError: format is not defined` in the Remote Storage Hub by synchronizing the `date-fns` import mesh.

## 📂 Key Files & Routes
- `src/app/actions/remote-storage-management.ts`: Hub for technical endpoint and secret stabilization.
- `src/app/actions/media-ops.ts`: Authoritative kernel for remote binary propagation.
- `src/components/shared/page-background.tsx`: Canonical atmospheric renderer.
- `src/app/dashboard/settings/remote-storage/page.tsx`: Remote storage orchestration viewport.
- `src/app/api/monitoring/scan/route.ts`: Forensic HTTP/SSL handshake engine.

## 🧪 Test Outcomes
- **Connection Handshake**: SUCCESS - Verified reachability and secret retrieval.
- **Binary Propagation**: SUCCESS - Verified end-to-end stream and remote path stability.
- **Atmospheric Sync**: SUCCESS - Verified zero-latency gradient and image projection.
- **Identity Isolation**: SUCCESS - Verified private documents remain in secure Firebase Storage.

## 🛠️ Setup Instructions
1.  **Secret Stabilization**: Set `CPANEL_REMOTE_API_KEY` in the hosting environment.
2.  **Encryption Mesh**: Ensure `ENCRYPTION_SECRET` is set for registry-stored secrets.
3.  **Registry Initialization**: Enter endpoints in the Remote Storage Hub and execute "Stabilize Endpoints".

## 🚀 Remaining Steps
- Monitor remote storage latency via DevOps telemetry.
- Finalize production SSL handshake verification for all mapped domains.
- Maintain absolute backward compatibility for legacy registry records.
