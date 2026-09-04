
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
| `projects` | `clientId` + `isDeleted` + `createdAt` | DESC | Client-specific mission tracking. |
| `projects` | `clientId` + `status` + `isDeleted` + `createdAt` | DESC | Client portal isolation mesh. |
| `invoices` | `isDeleted` + `createdAt` | DESC | Financial ledger status. |
| `invoices` | `clientId` + `isDeleted` + `createdAt` | DESC | Client-specific billing mesh. |
| `tasks` | `isDeleted` + `createdAt` | DESC | Mission-critical task ledger. |
| `tasks` | `projectId` + `isDeleted` + `createdAt` | DESC | Mission-critical task coordination. |
| `tasks` | `assignees` (ARRAY) + `isDeleted` + `createdAt` | DESC | Personnel-specific mission hub. |
| `income` | `isDeleted` + `createdAt` | DESC | Revenue telemetry. |
| `expenses` | `isDeleted` + `createdAt` | DESC | Expenditure telemetry. |
| `managed_content` | `category` + `isDeleted` + `status` + `createdAt` | DESC | Filtered content discovery (Standard Costs). |
| `managed_content` | `category` + `isDeleted` + `status` + `displayOrder` | ASC | Ordered content registry (Systems/Industries). |
| `leave_requests` | `isDeleted` + `status` + `createdAt` | DESC | Approved leave calendar sync. |
| `timeEntries` | `userId` + `date` + `isDeleted` + `createdAt` | DESC | Dashboard real-time time tracking. |

## 4. High-Intensity Telemetry Nodes (Cost Oversight)
| Node Mesh | Intensity | Logic | Stabilization Strategy |
| :--- | :--- | :--- | :--- |
| **Audit Mesh** | High | Writes on every action. | Paginated reads only. |
| **Chat Mesh** | High | Real-time messages. | Limit to 100 most recent nodes. |
| **Automation Logs** | Medium | Logic execution nodes. | Forensic archival after 90 days. |
| **Security Events** | Low | Critical anomalies. | Immediate administrative dispatch. |

---
*Authorized by APN Intelligence Kernel • Revision 1.4.0*
