# Teqbasket V8 Ecosystem - Production v1.0.0

A high-performance IT ecosystem built on Next.js, V8 Runtimes, and a distributed Firebase Mesh.

## 🚀 Propagation Protocol (Firebase Hosting)

Follow these steps to connect and deploy your application to the global mesh.

### 1. Initialization
Ensure Hosting is enabled in the [Firebase Console](https://console.firebase.google.com/project/teqbas-it/hosting).

### 2. Build Generation
Generate the static V8 kernel by running:
```bash
npm run build
```
This creates the production-ready `out` directory.

### 3. Mesh Propagation
Deploy the kernel to the Firebase CDN:
```bash
npm run deploy
```

### 4. Direct Terminal Access (Manual)
If you need to deploy hosting without rebuilding:
```bash
firebase deploy --only hosting
```

---

## 🔒 Security Kernels

- **Zero-Trust Rules**: Managed in `firestore.rules`.
- **Identity Mesh**: Handled via Google OAuth integration.
- **Master Admin Node**: teqbasketcanada@gmail.com.

---
*Synthesized by Teqbasket Solutions.*
