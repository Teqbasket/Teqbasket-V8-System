# Teqbasket V8 Ecosystem - Production v1.0.0

A high-performance IT ecosystem built on Next.js, V8 Runtimes, and a distributed Firebase Mesh.

## 🚀 Propagation Protocol (Deployment)

This platform is architected for **Firebase App Hosting**. Follow these steps to deploy to the global edge:

### 1. Repository Setup
- Push this codebase to a private repository on **GitHub**.

### 2. Firebase Provisioning
- Navigate to the [Firebase Console](https://console.firebase.google.com/).
- Select your project.
- **Authentication**: Enable "Google" as a sign-in provider.
- **Firestore**: Enable "Production Mode" and select a region closest to your primary user base.

### 3. App Hosting Connection
- In the Firebase Console, go to **Build > App Hosting**.
- Connect your GitHub repository.
- Set the root directory and build settings (Default: Next.js).

### 4. Environment Variables
Add these keys in the App Hosting configuration:
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `GEMINI_API_KEY` (For TEQ Assistant logic)

### 5. Final Propagation (Initialization)
Once the deployment is complete and your URL is live:
1. Visit `https://your-domain.com/install`.
2. Follow the **Installation Protocol** to seed your database mesh (Industries, Services, etc.).
3. Define your **Visual DNA** (Site Title and Colors).
4. Launch the platform.

## 🛠️ Management Matrix

- **Admin Terminal**: Access `/admin` to manage services, industries, and the CRM mesh.
- **TEQ Assistant**: High-velocity AI logic located in `src/ai/flows`.
- **Financial Mesh**: Manage enterprise billables via the Invoices registry.

## 🔒 Security Kernels

- **Zero-Trust Rules**: Managed in `firestore.rules`.
- **Identity Mesh**: Handled via Google OAuth integration.

---
*Synthesized by Teqbasket Solutions.*
