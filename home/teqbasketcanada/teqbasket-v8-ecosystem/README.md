# Teqbasket V8 Ecosystem - Production v1.0.0

A high-performance IT ecosystem built on Next.js, V8 Runtimes, and a distributed Firebase Mesh.

## 🚀 Propagation Protocol (Deployment)

If you encounter `npm error enoent` while building, it means you are in the home directory (`/home/teqbasketcanada/`) instead of the project directory. Use this protocol to resolve:

### 1. Localization & Verification
Identify the project node in your current terminal session:
```bash
# Find the project directory
find . -maxdepth 2 -name package.json
```

If the command returns `./teqbasket-v8-ecosystem/package.json`, enter the directory:
```bash
cd teqbasket-v8-ecosystem
```

### 2. Build Generation
Generate the static V8 kernel. This pre-renders all technical discovery nodes for the planetary edge:
```bash
npm run build
```

### 3. Mesh Propagation
Deploy the kernel to the Firebase Global Mesh:
```bash
npm run deploy
```

---

## 🔒 Security Kernels

- **Zero-Trust Rules**: Managed in `firestore.rules`. Fixed 'list' permission issues for public registries.
- **Identity Mesh**: Handled via Google OAuth integration.
- **Master Admin Node**: teqbasketcanada@gmail.com.

---
*Synthesized by Teqbasket Solutions.*
