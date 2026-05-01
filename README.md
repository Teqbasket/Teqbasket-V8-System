# Teqbasket V8 Ecosystem - Production v1.0.0

A high-performance IT ecosystem built on Next.js, V8 Runtimes, and a distributed Firebase Mesh.

## 🚀 Propagation Protocol (Standard Deployment)

This platform is architected for **Firebase App Hosting**. Follow these steps for the most efficient edge deployment:

1. **Repository**: Push code to a private GitHub repository.
2. **Firebase Provisioning**: Enable Auth (Google) and Firestore (Production Mode) in the [Firebase Console](https://console.firebase.google.com/).
3. **App Hosting Connection**: In the Console, go to **Build > App Hosting** and connect your repo.
4. **Environment Variables**: Add your Firebase Config keys and `GEMINI_API_KEY` to the App Hosting dashboard.
5. **Finalization**: The platform is now live. Administrative access is managed via the /admin terminal for verified nodes.

---

## 🛠️ cPanel Deployment Protocol (Alternative)

If you are installing this on a server managed via **cPanel File Manager**, follow these precise technical steps:

### 1. Local Build Preparation
Before uploading, you must generate the production build on your local machine:
```bash
npm run build
```
This creates the `.next` folder containing the optimized production application.

### 2. File Ingestion (cPanel File Manager)
1. **Compress**: Zip the following files/folders: `.next`, `public`, `package.json`, `next.config.ts`, `tailwind.config.ts`, and `tsconfig.json`. (Do NOT include `node_modules`).
2. **Upload**: Use cPanel **File Manager** to upload the zip to your application directory (usually a folder outside of `public_html`).
3. **Extract**: Use the "Extract" function in File Manager.

### 3. Node.js Configuration
1. Go to cPanel **"Setup Node.js App"**.
2. **Create Application**:
   - **Node.js version**: Select 18.x or 20.x.
   - **Application mode**: Production.
   - **Application root**: The folder where you extracted the files.
   - **Application URL**: Your primary domain or subdomain.
   - **Application startup file**: `node_modules/next/dist/bin/next` (or use a custom `server.js` if your host requires it).
3. **Environment Variables**: Use the "Add Variable" button to input your `NEXT_PUBLIC_FIREBASE_...` keys and `GEMINI_API_KEY`.
4. **Run Install**: Click **"Run NPM Install"** within the Node.js selector interface to populate the server-side `node_modules`.

### 4. Port & Proxy
Ensure your Node.js application is running. Most cPanel Node selectors automatically handle the reverse proxy from the domain to the internal Node port.

---

## 🔒 Security Kernels

- **Zero-Trust Rules**: Managed in `firestore.rules`.
- **Identity Mesh**: Handled via Google OAuth integration.
- **Master Admin Nodes**: teqbasketcanada@gmail.com, admi.teqbasket@gmail.com.

---
*Synthesized by Teqbasket Solutions.*
