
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
- **Registry Synchronization**: Resolved `ReferenceError` for missing icon imports (`SendHorizontal`, `Briefcase`) and state nodes (`previewDevice`) across the CMS and Portfolio Hub.
- **Remote API Key Stabilization**: Integrated a secure input node for `remoteApiKey` in the Remote Storage hub. 
- **Secret Mesh Hybridization**: Orchestrated a dual-resolution path for `CPANEL_REMOTE_API_KEY`, prioritizing the encrypted database registry over environment fallbacks.
- **Compact Landscape Design**: Implemented "Small Length" cards (h-180px) with a 35/65 visual-to-info split in Portfolio.
- **Bolt-Pill Technical Mesh**: High-fidelity badges featuring Cyan Zap icons and bold uppercase text nodes.
- **Remote Storage Mesh**: Added cPanel-specific configuration hub with secure endpoint management and API key status tracking.
- **Asset Propagation Shift**: Transitioned Logos, Team Photos, and Portfolio images to use Remote Storage (cPanel) server actions instead of client-side Firebase uploads.
- **Page Background Mesh**: Engineered a dynamic background configuration module for page-level registries (About, Team, Services, etc.).
- **Atmospheric Protocols**: Implemented restrained APN gradients (Navy/Cyan) and remote-image backgrounds with optional forensic dot patterns.

## 📂 Key Files & Routes
- `src/app/actions/remote-storage-management.ts`: Authoritative hub for remote secret and endpoint stabilization.
- `src/app/actions/media-ops.ts`: Authoritative kernel for remote asset propagation.
- `src/app/dashboard/settings/remote-storage/page.tsx`: Remote storage orchestration node.
- `src/components/shared/page-background.tsx`: Canonical renderer for page-level atmospheres.
- `src/core/security/permissions.ts`: Definitive RBAC registry.

## 🛠️ Next Steps
- Preserve existing high-fidelity design standards across all additive changes.
- Maintain absolute backward compatibility for legacy registry records.
- Monitor remote storage latency via the DevOps telemetry node.
