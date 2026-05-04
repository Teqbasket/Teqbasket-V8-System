# Teqbasket V8 Ecosystem - Production v1.0.0

A high-performance IT ecosystem built on Next.js, V8 Runtimes, and a distributed Firebase Mesh.

## 🚀 Propagation Protocol

This platform is configured for **Static Export** and **Firebase Hosting**.

### 1. Build Generation
To generate the static assets, run:
```bash
npm run build
```
This will create an `out` folder in the root directory.

### 2. Deployment to Firebase
To build and deploy to Firebase Hosting in one step:
```bash
npm run deploy
```

### 3. Alternative (Manual)
- **Hostinger**: Upload the contents of the `out` folder to your public_html directory.
- **Firebase Hosting**: Run `firebase deploy` (ensure your `firebase.json` points to the `out` folder).

### 4. Environment Synchronization
Ensure the following variables are configured in your build environment (or `.env.local`):
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `GEMINI_API_KEY` (Required for AI assistant)

---

## 🔒 Security Kernels

- **Zero-Trust Rules**: Managed in `firestore.rules`.
- **Identity Mesh**: Handled via Google OAuth integration.
- **Master Admin Node**: teqbasketcanada@gmail.com.

---
*Synthesized by Teqbasket Solutions.*
