# APN WebWorks - Domain Propagation Manifest

## 🗺️ Corporate Subdomain Mesh
To activate the Multi-Subdomain Portal architecture, the following host nodes must be added to the production hosting provider (Firebase App Hosting or Vercel).

| Hostnode | Internal Operational Target | Required Permission |
| :--- | :--- | :--- |
| `apnwebworks.ca` | Public Origin (`/`) | Public |
| `www.apnwebworks.ca` | Redirect to Apex | Public |
| `admin.apnwebworks.ca` | `/dashboard/settings` | `users.read` |
| `ceo.apnwebworks.ca` | `/dashboard/reports` | `reports.read` |
| `cto.apnwebworks.ca` | `/dashboard/monitor` | `devops.read` |
| `cfo.apnwebworks.ca` | `/dashboard/finances` | `finance.read` |
| `coo.apnwebworks.ca` | `/dashboard/crm` | `clients.read` |
| `coreteam.apnwebworks.ca` | `/dashboard/projects` | `projects.read` |
| `client.apnwebworks.ca` | `/dashboard` | `CLIENT` Role |

## 🛡️ Security Synchronization
1. **Firebase Authorized Domains**: All the above domains MUST be added to the Firebase Console (Authentication > Settings > Authorized Domains).
2. **Cookie Scoping**: The identity handshake is forensicially scoped to the Apex domain (`.apnwebworks.ca`) to enable Shared SSO.
3. **SSL/TLS**: Every node requires automated TLS termination (HTTPS) for secure identity propagation.

---
*Authorized by APN DevOps Kernel • Revision 1.0.0*
