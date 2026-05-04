# Teqbasket V8 Ecosystem - Production v1.0.0

A high-performance IT ecosystem built on Next.js, V8 Runtimes, and a distributed Firebase Mesh.

## 🚀 Propagation Protocol (Firebase Hosting)

If you encounter `npm error enoent` while building, ensure you are in the project root directory.

### 1. Verification
Check if you see `package.json` in your current directory:
```bash
ls package.json
```
If you see an error, find the project folder:
```bash
find . -maxdepth 2 -name package.json
```
Then `cd` into that directory (e.g., `cd teqbasket-v8-ecosystem`).

### 2. Build Generation
Generate the static V8 kernel. This pre-renders all technical discovery nodes:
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

- **Zero-Trust Rules**: Managed in `firestore.rules`.
- **Identity Mesh**: Handled via Google OAuth integration.
- **Master Admin Node**: teqbasketcanada@gmail.com.

---
*Synthesized by Teqbasket Solutions.*
