# Teqbasket V8 Ecosystem - Production v1.0.0

A high-performance IT ecosystem built on Next.js, V8 Runtimes, and a distributed Firebase Mesh.

## 🚀 Propagation Protocol (Firebase App Hosting)

This platform is architected for **Firebase App Hosting**, the optimized environment for Next.js Server Components and SSR.

### 1. Repository Preparation
- Push your code to a private GitHub repository.

### 2. Firebase Provisioning
- Go to the [Firebase Console](https://console.firebase.com/).
- **Authentication**: Enable Google Sign-In.
- **Firestore**: Enable Production Mode.
- **App Hosting**: Click "Get Started" in the build menu and connect your GitHub repository.

### 3. Environment Synchronization
In the App Hosting dashboard, add the following Environment Variables to the "Secrets" or "Environment Variables" tab:
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `GEMINI_API_KEY` (Required for TEQ Assistant)

### 4. Finalization
App Hosting will automatically detect the Next.js build settings. Once the build is complete, your platform will be live at the generated `.web.app` or `.firebaseapp.com` domain.

---

## 🛠️ cPanel Deployment Protocol (Legacy Alternative)

If using **cPanel Node.js Selector**:
1. Run `npm run build` locally.
2. Compress `.next`, `public`, `package.json`, `next.config.ts`, and `tailwind.config.ts`.
3. Upload to cPanel and initialize the Node.js application pointing to the Next.js startup node.

---

## 🔒 Security Kernels

- **Zero-Trust Rules**: Managed in `firestore.rules`.
- **Identity Mesh**: Handled via Google OAuth integration.
- **Master Admin Node**: teqbasketcanada@gmail.com.

---
*Synthesized by Teqbasket Solutions.*
