# APN Business OS - Project Hub Discovery Mesh (15-Node Specification)

This document serves as the definitive technical memory for the `src/app/dashboard/projects/[id]/page.tsx` architecture. It forensicially defines the content and logical intent for all 15 strategic mission hubs.

---

## 01. OVERVIEW (360-Degree Command Hub)
- **Intent**: Real-time aggregated telemetry for executive mission oversight.
- **Content Mesh (11 Primary Cards)**:
  1.  **Mission Progress**: Circular SVG gauge with percentage, "On Track" sentinel, Client Visibility status, and live health/sync pulse. Bottom actions: +Timeline Tasks, +Blocker, +Team.
  2.  **Upcoming Milestones**: Filtered milestone list with "Mountain" empty state and "+ Add Milestone" trigger.
  3.  **Capital Status**: Billed vs. Paid capital ratio with settled percentage gauge (Gated by FINANCE_READ).
  4.  **DevOps Health**: Connectivity pulse for linked domain nodes with "HardDrive" empty state.
  5.  **Artifact Registry**: Columnar list of stabilized binary documents (Agreements, Reports) with download capability.
  6.  **Activation Readiness**: Checklist progress for mandatory requirements (Credentials, Handshakes, etc.).
  7.  **Tasks Summary**: Task status counter (Approved vs In Progress) with clipboard icon.
  8.  **Cases Summary**: Discovery incident counter with folder icon.
  9.  **Team Summary**: Visual avatar mesh of assigned personnel with "Add Team Member" trigger.
  10. **Licenses**: Active license platform sync status (Zap pulse) or "None Required" badge.
  11. **Recent Activity**: Top activity entries with forensic audit trail.
- **Sentinel**: "Mission Critical Alerts" box (Red) triggers if urgent/critical tasks are overdue or active.

## 02. TIMELINE (Lifecycle Stepper)
- **Intent**: Linear visualization of the 14-node production cycle.
- **Registry Node**: `LIFECYCLE_NODES` constant.
- **UI Mesh**: Serpentine or Horizontal stepper showing `PLANNING` through `MAINTENANCE`.
- **Telemetry**: Displays "Approached Milestone" alerts based on the `targetDate`.

## 03. TASKS (Technical Deliverable Mesh)
- **Views**: Board (Kanban) and List viewports.
- **Intake Engine**: 4-section high-fidelity dialog:
  - **Info**: Title, Description (Rich Text), Task ID Preview.
  - **Linkage**: Project/Client resolution, Project Area (System ID).
  - **Personnel**: Assignee mesh with **Workload Sentinel** (High-load warning if > 3 active tasks).
  - **Priority/Status**: Segmented controls (CRITICAL to LOW).
  - **Checklist**: Inline add/complete/purge protocol.
  - **Attachments**: 100MB binary dropzone with remote propagation.
- **Permissions**: Restricted to Staff or authorized Client identities.

## 04. CASES (Discovery Incident Hub)
- **Intent**: Lifecycle support for bugs, updates, and post-handover requests.
- **Intake Engine**: 7-section high-fidelity dialog matching corporate reference.
- **Lifecycle Support**: Reopening resolved cases, linking to specific project versions.
- **Data Mesh**: reproduction steps, expected vs. actual behavior, technical fix summaries.

## 05. TEAM (Personnel Mesh)
- **Intent**: Visualization of the organizational mesh assigned to the mission.
- **Content**: Avatar cards with Name, Designation, and **Live Neural Presence** (Online/Offline) telemetry.
- **Actions**: Admin reassignment (Gated) and direct Profile deep-links.

## 06. FILES (Binary Artifact Registry)
- **Intent**: Unified access node for all project-linked documents and media.
- **UI Mesh**: Columnar Table (Artifact Name, Category, Weight, Stabilization Date).
- **Actions**: Direct download node, public URL resolution.

## 07. BLUEPRINT (Technical Narrative)
- **Intent**: Core mission documentation.
- **Content**: Project description narrative + **Service Module Spec** (fetched from `managed_content`).
- **Visual**: GlassCard projection with category icons.

## 08. FINANCE (Capital Stabilization)
- **Permissions**: Strictly gated via `APN_PERMISSIONS.FINANCE_READ`.
- **Content**: Profit Mesh, Revenue Telemetry, and Detailed Expenditure Ledger.
- **Analytics**: Budget Burn Rate (%) and realized vs. planned capital flow.

## 09. INVOICES (Capital Node Ledger)
- **Intent**: Monitoring of billing cycles and Stripe settlement nodes.
- **UI Mesh**: Table showing Invoice ID, Value, Status (SENT to PAID), and Due Date.
- **Action**: Direct deep-links to the Invoice Document center.

## 10. AGREEMENT (Strategic Instruments)
- **Intent**: Legal compliance and signature mesh.
- **Content**: Card grid showing Master Service Agreements and specific mission addenda.
- **Status**: Visual indicators for `DRAFT`, `SENT`, `SIGNED`, and `COMPLETED`.

## 11. COMMUNICATION (Chat Channels)
- **Intent**: Real-time synchronization mesh.
- **Content**: List of chat rooms (PROJECT, CLIENT_SYNC) with unread badge telemetry.
- **Link**: Deep-link to the unified `ChatHubMesh`.

## 12. CHANGES (Version Snapshots)
- **Intent**: Production versioning and historical state stabilization.
- **Content**: Version Ledger (v1.0.0, etc.) with changelog narratives and artifact links.

## 13. DEVOPS (Infrastructure Pulse)
- **Intent**: Monitoring of digital assets associated with the project.
- **Content**: Domain list with live HTTP/SSL health telemetry (UP/DOWN/DEGRADED).
- **Registry**: Links to the `domains` collection.

## 14. ACTIVITY (Forensic Audit Ledger)
- **Intent**: Immutable history of all state changes for this project.
- **Registry Node**: `auditLogs` query filtered by `resourceId == project.id`.
- **Content**: Action label, Actor Email, Timestamp, and Diagnostic Sentinel (for index errors).

## 15. COMPLETION (Terminal Protocol)
- **Intent**: Handover and support initialization.
- **Action**: URL stabilization node and "Finalize Mission" protocol.
- **Post-Closure**: Triggers the Feedback Handshake and Archives the discovery node.

---
*Authorized by APN Intelligence Kernel • Registry Hub Memory Stabilized*