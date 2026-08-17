run de# Teqbasket V8 Ecosystem - Production v1.1.0

A high-performance IT ecosystem built on Next.js 15, Node.js 20, and the Firebase Global Mesh.

## 🚀 Propagation Protocol (Deployment)

This application is architected for **Firebase App Hosting** or **AWS Lightsail**.

### 1. Pre-Deployment Validation
Verify the clinical integrity of the local build and logic mesh:
```bash
# Verify build integrity
npm run build

# Execute forensic audit (Tests)
npm run test
```

### 2. Infrastructure Optimization (AWS Lightsail / Nginx)
To stabilize the multi-subdomain portal mesh on Nginx, execute these commands:

```bash
# 1. Back up current stabilization node
sudo cp /etc/nginx/sites-available/apn-business-os /etc/nginx/sites-available/apn-business-os.bak

# 2. Propagate new configuration
sudo cp deployment/nginx/apn-business-os.conf /etc/nginx/sites-available/apn-business-os

# 3. Clinical Validation
sudo nginx -t

# 4. Mesh Activation
sudo systemctl reload nginx
```

### 3. Process Management (PM2)
To ensure the production node remains stabilized with automatic restarts:

```bash
# Initialize process mesh
pm2 start ecosystem.config.js --env production

# Verify telemetry
pm2 status
pm2 logs apn-business-os

# Zero-downtime reload
pm2 reload all
```

### 4. Mesh Propagation (Firebase)
Deploy the kernel to the production environment:
```bash
# Push to main to trigger App Hosting build
git push origin main
```

Refer to `docs/deployment-plan.md` for full environment and secret synchronization details.

---

## 🔒 Security Kernels

- **Zero-Trust Mesh**: Managed via `firestore.rules` and `storage.rules`.
- **Identity Guard**: Neural MFA and Session Hardening active.
- **Rate Limiting**: Throttling active on all sensitive entry nodes.
- **Master Admin Node**: teqbasketcanada@gmail.com.
- **Subdomain SSO**: Shared apex session cookies active across all portal host nodes.

---
*Synthesized by Teqbasket Solutions • Authorized by APN Security Kernel.*
