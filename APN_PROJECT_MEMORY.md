# APN Business OS - Project Memory

## 🏗️ System Architecture
- **Framework**: Next.js 15.5 (App Router), React 19.
- **Styling**: Tailwind CSS, Shadcn UI, Framer Motion.
- **Registry Node (Database)**: Firebase Firestore (Memory-cache optimized).
- **Identity Mesh**: Firebase Auth with MFA and OTP protocols.
- **Asset Registry**: Remote CPanel propagation for large assets (up to 100GB).

## 🚀 Mission Hub (Project Details)
The Project Hub is a 15-node discovery mesh that orchestrates the entire production lifecycle.

### 📋 Registry Tabs & Content
Detailed specifications for each tab are archived in `docs/PROJECT_HUB_MEMORY.md`.
1.  **Overview**: 360-degree command dashboard (Progress, Milestones, Finance, DevOps, Artifacts, Readiness, Tasks, Cases, Team, Licenses, Activity).
2.  **Timeline**: 11-node lifecycle stepper, temporal telemetry ribbon, and automated reminder schedule (14, 7, 3, 1d).
3.  **Tasks**: Technical deliverable mesh (TODO to DONE) with integrated time-tracking, review flow, and high-fidelity intake dialog.
4.  **Cases**: Technical discovery incidents (Bug, Support, Update) with reproduction mesh and activity logs.
5.  **Team**: Personnel mesh with identity avatars and status indicators.
6.  **Files**: Binary artifact registry for documents, reports, and assets.
7.  **Blueprint**: Technical narrative and service module specifications.
8.  **Finance**: (Gated) Budget vs. Actual telemetry and capital stabilization nodes.
9.  **Invoices**: Capital node ledger (Draft to Paid) with Stripe integration.
10. **Agreement**: Strategic instruments and legal signature mesh.
11. **Communication**: Real-time chat channels and handoff missions.
12. **Changes**: Production versioning and historical snapshots.
13. **DevOps**: Infrastructure node monitoring and endpoint health.
14. **Activity**: Forensic audit ledger for all mission-critical transitions.
15. **Completion**: Terminal protocol and support cycle initialization.

## 🔒 Security Kernel (RBAC)
- **Roles**: SUPER_ADMIN, OWNER, CEO, CTO, CFO, COO, CORE_TEAM, FINANCE, MARKETING, SUPPORT, CLIENT, EMPLOYEE, COMMENT_USER.
- **Gated Nodes**: Finance (FINANCE_READ), System Settings (SYSTEM_SETTINGS_MANAGE), Admin Reviews (IDENTITY_VERIFY_REVIEW).
- **Identity Verification**: Mandatory for sensitive registry access.

## 📅 Status Protocols
- **Tasks**: TODO, READY, IN_PROGRESS, BLOCKED, SUBMITTED, CHANGES_REQUESTED, APPROVED, DONE.
- **Project**: PLANNING, APPROVED, ACTIVE, DEVELOPMENT, TESTING, CLIENT_REVIEW, COMPLETED, PUBLISHED, ARCHIVED.
- **Finance**: DRAFT, SENT, VIEWED, PARTIALLY_PAID, PAID, OVERDUE, VOID.

## 🛠️ Stabilized Components
- **Task Creation Engine**: 3-section intake node with real-time Task ID preview and workload sentinel.
- **Case Intake Hub**: High-fidelity 7-section discovery architect matching corporate specification.
- **Project Timeline**: Serpentine lifecycle stepper and automated deadline mesh.
- **Overview Hub**: Explainable health signals and aggregated registry summaries.

## 💎 Recent Calibrations
- **Mission Hub Memory**: Created `docs/PROJECT_HUB_MEMORY.md` to archive the high-fidelity specification of all 15 navigation nodes.
- **Icon Registry Mesh**: Fixed multiple ReferenceErrors for `Hash`, `Type`, `LinkIcon`, and `Settings2`.
- **Task Hub Synchronization**: Stabilized the Tasks tab with high-fidelity UI matching the corporate reference specification.
- **Logical Node Alignment**: Resolved `handleSave`, `handleCorrection`, and `handleTitleChange` ReferenceErrors.
- **Registry Synchronization**: Stabilized `TASK_STATUS_OPTIONS`, `TASK_PRIORITY_OPTIONS`, and `LIFECYCLE_NODES` constants in `src/app/dashboard/projects/[id]/page.tsx`.
- **Overview Continuity**: Consolidated Overview logic into the unified `Tabs` mesh to prevent content disappearance during tab navigation.
- **Null Safety Implementation**: Resolved `TypeError` in onboardingChecklist resolution by adding optional chaining and fallback registries in `src/app/dashboard/projects/[id]/page.tsx`.
- **Case Hub Stabilization**: Re-engineered the Cases tab with a reference-grade 7-section intake mesh and activity timeline.
