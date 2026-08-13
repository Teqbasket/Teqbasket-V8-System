# APN WebWorks - Domain Propagation Manifest

## 🗺️ Corporate Subdomain Mesh
To activate the Multi-Subdomain Portal architecture, the following host nodes must be added to the production hosting provider (Vercel or Firebase App Hosting).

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

## 🛠️ DNS Configuration (Vercel Optimized)
Follow these clinical mappings in your DNS registry (e.g., Cloudflare, Google Domains).

| Host (Name) | Type | Value |
| :--- | :--- | :--- |
| `@` | A | `76.76.21.21` |
| `www` | CNAME | `cname.vercel-dns.com.` |
| `admin` | CNAME | `cname.vercel-dns.com.` |
| `ceo` | CNAME | `cname.vercel-dns.com.` |
| `cto` | CNAME | `cname.vercel-dns.com.` |
| `cfo` | CNAME | `cname.vercel-dns.com.` |
| `coo` | CNAME | `cname.vercel-dns.com.` |
| `coreteam` | CNAME | `cname.vercel-dns.com.` |
| `client` | CNAME | `cname.vercel-dns.com.` |

## ⚠️ RESTRICTED NODES - DO NOT MODIFY
To maintain operational integrity and email propagation, do NOT alter the following record types:

- **MX Records**: Handles inbound corporate mail dispatches.
- **SPF Records** (`v=spf1...`): Authorizes the mail dispatch mesh.
- **DKIM Records** (`*._domainkey`): Cryptographic identity for outbound dispatches.
- **DMARC Records** (`_dmarc`): Forensic policy for identity alignment.

## 🛡️ Security Synchronization
1. **Firebase Authorized Domains**: All the above domains MUST be added to the Firebase Console (Authentication > Settings > Authorized Domains).
2. **Cookie Scoping**: The identity handshake is forensicially scoped to the Apex domain (`.apnwebworks.ca`) to enable Shared SSO.
3. **SSL/TLS**: Every node requires automated TLS termination (HTTPS) for secure identity propagation.

---
*Authorized by APN DevOps Kernel • Revision 1.1.0*