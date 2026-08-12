# APN Production Query Audit & Optimization Mesh

## 1. Executive Summary
This document forensicially audits the Firestore query patterns within the APN Business OS. It identifies necessary composite indexes, documents clinical boundaries (pagination), and highlights high-intensity telemetry nodes to ensure zero-latency operational scale and cost stabilization.

## 2. Strategic Optimization Protocol
*   **Default Node Limit**: 50 units. Applied to all `useQueryMesh` instances to prevent unbounded reads.
*   **Forensic Pagination**: Infinite-scroll (startAfter) implemented for high-volume registries (Audit Logs, Automation Logs).
*   **Soft-Delete Constraint**: Every operational query strictly filters by `isDeleted == false`.

## 3. Necessary Composite Indexes
The following index nodes must be stabilized in the Firebase console to support high-fidelity filtering and ordering:

| Collection | Fields | Sort | Purpose |
| :--- | :--- | :--- | :--- |
| `auditLogs` | `isDeleted` + `createdAt` | DESC | Global forensic ledger pagination. |
| `projects` | `isDeleted` + `createdAt` | DESC | Dashboard project mesh. |
| `invoices` | `isDeleted` + `createdAt` | DESC | Financial ledger status. |
| `tasks` | `isDeleted` + `createdAt` | DESC | Mission task orchestration. |
| `income` | `isDeleted` + `createdAt` | DESC | Revenue telemetry. |
| `expenses` | `isDeleted` + `createdAt` | DESC | Expenditure telemetry. |
| `projects` | `clientId` + `isDeleted` + `createdAt` | DESC | Client-specific mission tracking. |
| `tasks` | `projectId` + `isDeleted` + `createdAt` | DESC | Mission-critical task coordination. |
| `emails` | `projectId` + `isDeleted` + `timestamp` | DESC | Project-linked communication threads. |
| `emails` | `clientId` + `isDeleted` + `timestamp` | DESC | Client identity relationship mesh. |
| `invoices` | `status` + `isDeleted` + `createdAt` | DESC | Financial status filtering. |
| `automationLogs` | `isDeleted` + `createdAt` | DESC | Logic execution forensics. |

## 4. High-Intensity Telemetry Nodes (Cost Oversight)
| Node Mesh | Intensity | Logic | Stabilization Strategy |
| :--- | :--- | :--- | :--- |
| **Audit Mesh** | High | Writes on every action. | Paginated reads only. |
| **Chat Mesh** | High | Real-time messages. | Limit to 100 most recent nodes. |
| **Automation Logs** | Medium | Logic execution nodes. | Forensic archival after 90 days. |
| **Security Events** | Low | Critical anomalies. | Immediate administrative dispatch. |

---
*Authorized by APN Intelligence Kernel • Revision 1.1.0*
