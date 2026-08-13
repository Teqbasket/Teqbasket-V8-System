# APN WebWorks - DNS Propagation Protocol (Cloudflare & Lightsail)

This document establishes the clinical steps required to synchronize your Cloudflare DNS registry with the AWS Lightsail production node.

## ⚠️ RESTRICTED RECORDS - DO NOT MODIFY
To maintain operational integrity and email propagation, do **NOT** alter or remove the following record types:
- **MX Records**: Inbound corporate mail delivery.
- **SPF Records** (`v=spf1...`): Authorization for outbound dispatches.
- **DKIM Records**: Cryptographic identity nodes for mail.
- **DMARC Records**: Forensic policy for identity alignment.

## 🗺️ Hostname Propagation Ledger
Configure the following records in the Cloudflare DNS dashboard. Replace `[LIGHTSAIL_STATIC_IP]` with the actual IP address assigned to your Lightsail instance.

| Type | Name | Content | Proxy Status |
| :--- | :--- | :--- | :--- |
| **A** | `@` | `[LIGHTSAIL_STATIC_IP]` | Proxied (Orange) |
| **CNAME** | `www` | `apnwebworks.ca` | Proxied (Orange) |
| **CNAME** | `admin` | `apnwebworks.ca` | Proxied (Orange) |
| **CNAME** | `ceo` | `apnwebworks.ca` | Proxied (Orange) |
| **CNAME** | `cto` | `apnwebworks.ca` | Proxied (Orange) |
| **CNAME** | `cfo` | `apnwebworks.ca` | Proxied (Orange) |
| **CNAME** | `coo` | `apnwebworks.ca` | Proxied (Orange) |
| **CNAME** | `coreteam` | `apnwebworks.ca` | Proxied (Orange) |
| **CNAME** | `client` | `apnwebworks.ca` | Proxied (Orange) |

## 🛡️ Cloudflare Proxy Intelligence

### 1. SSL/TLS Handshake
- **Mode**: Set to **Full (Strict)**.
- **Reason**: This ensures Cloudflare validates the certificate on your Lightsail Nginx server. If using a self-signed cert or if the origin is HTTP-only, use **Full**, but **Full (Strict)** is the professional standard for the APN OS.

### 2. Network Sync (WebSockets)
- **Status**: **Enabled**.
- **Reason**: Essential for Firestore real-time data propagation and the Chat Mesh module. (Cloudflare > Network > WebSockets).

### 3. Edge Cache Guard
- **Status**: **Bypass for Subdomains**.
- **Reason**: To prevent sensitive dashboard telemetry from being cached at the edge, ensure that Cloudflare Page Rules do not have "Cache Everything" active for the portal subdomains. The application already sends `private, no-store` headers for these routes.

### 4. Header Handshake
- When "Proxied" (Orange Cloud) is active, Cloudflare acts as the front-end. The Nginx configuration provided in `deployment/nginx/apn-business-os.conf` is designed to receive and process the `Host` header correctly through this proxy.

---
*Authorized by APN DevOps Kernel • Revision 1.1.0*
