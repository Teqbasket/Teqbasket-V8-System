# APN WebWorks - Production QA & Verification Protocol

This protocol establishes the clinical steps required to verify the stability and security of the APN Business OS following propagation to AWS Lightsail and Cloudflare.

## 🏁 Phase 1: Infrastructure Handshake

### 1.1 DNS & SSL Resolution
For every host node listed below, verify:
- [ ] **DNS Path**: Resolves to the correct Lightsail Static IP.
- [ ] **SSL/TLS**: Browser shows a valid certificate (Full/Strict via Cloudflare).
- [ ] **Host Boundary**: URL remains the subdomain (no 301 redirects to apex for portals).

**Nodes to Verify:**
- `apnwebworks.ca` (Root)
- `www.apnwebworks.ca` (Root)
- `admin.apnwebworks.ca` (Systems)
- `ceo.apnwebworks.ca` (Intelligence)
- `cto.apnwebworks.ca` (DevOps)
- `cfo.apnwebworks.ca` (Finance)
- `coo.apnwebworks.ca` (CRM)
- `coreteam.apnwebworks.ca` (Production)
- `client.apnwebworks.ca` (Enterprise Portal)

### 1.2 Header Propagation (Nginx)
- [ ] Access `/api/monitoring` from any subdomain.
- [ ] Verify `latency` node returns a value < 200ms.
- [ ] Check logs (`pm2 logs`) to ensure `Host` headers are being received as the specific subdomain.

---

## 🔐 Phase 2: Neural Identity & SSO

### 2.1 Cross-Subdomain SSO
- [ ] Log in at `apnwebworks.ca/auth/login`.
- [ ] Navigate directly to `coreteam.apnwebworks.ca`.
- [ ] **Verification**: The session must persist without re-authentication.

### 2.2 MFA & Step-up Auth
- [ ] Initialize MFA at `admin.apnwebworks.ca/dashboard/security/mfa`.
- [ ] Log out and log back in.
- [ ] **Verification**: The MFA challenge must trigger and forensicially redirect you back to the `admin.` portal.

### 2.3 Access Key Restoration (Password Reset)
- [ ] Trigger a reset link from `apnwebworks.ca/auth/forgot-password`.
- [ ] Click the link in the dispatch email.
- [ ] **Verification**: After reset, the "Continue" handshake should return you to the origin portal.

---

## 🚀 Phase 3: Operational Mesh

### 3.1 Real-time Synchronization (Firestore)
- [ ] Open `coreteam.apnwebworks.ca/dashboard/chat`.
- [ ] Send a message from one device.
- [ ] **Verification**: Message propagates instantly to another authenticated device (Validates WebSocket through Nginx/Cloudflare).

### 3.2 Client Isolation
- [ ] Log in as a **CLIENT** identity.
- [ ] Attempt to access `admin.apnwebworks.ca`.
- [ ] **Verification**: The system must forensicially intercept the request and redirect to `apnwebworks.ca/dashboard`.

### 3.3 Deep-Link Intelligence
- [ ] Open a "Task Assigned" email dispatch.
- [ ] Click the "Secure Action Node" link.
- [ ] **Verification**: Link must point to `coreteam.apnwebworks.ca` for staff or `client.apnwebworks.ca` for clients.

---

## 📱 Phase 4: UX & Edge Quality

### 4.1 Cache Guard Audit
- [ ] Open Browser DevTools (Network Tab).
- [ ] Access any `/dashboard` route.
- [ ] **Verification**: Response header must include `Cache-Control: private, no-store, max-age=0`.

### 4.2 Responsive Registry
- [ ] Resize viewport to `375px` (Mobile).
- [ ] Verify the sidebar collapses into the mobile "Glass Panel" menu.
- [ ] Test the "Intake Registry" table scrolling on mobile.

---

## 🛠️ Post-QA Finalization
If all nodes are **VERIFIED**, log the successful stabilization in the `auditLogs` mesh via a manual registry entry.

*Authorized by APN Quality Assurance Kernel • Revision 1.1.0*
