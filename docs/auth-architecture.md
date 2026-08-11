# APN Neural Identity Handshake Protocol

## Authentication State Machine

### 1. Security Entry & Rate Limiting
- **Node**: Edge/Middleware
- **Action**: Check IP reputation and request frequency.
- **Fail State**: 429 Too Many Requests.

### 2. Primary Handshake (Credential Entry)
- **Node**: `/auth/login`
- **Logic**: Email + Password validation via Firebase Auth.
- **Audit**: Log attempt in `auditLogs`.
- **Lock Check**: If failed attempts > 5, move to `ACCOUNT_LOCKED` state.

### 3. MFA & Risk Auditing
- **Node**: Server Action
- **MFA Options**: TOTP (Authenticator), Recovery Codes.
- **Risk Check**: Compare current session metadata (IP, User Agent) against `sessions` history.
- **Step-up Auth**: Trigger Email OTP if "New Device" detected.

### 4. Session Synchronization
- **Node**: `/api/auth/session`
- **Action**: Mint HTTP-only `__session` cookie via Firebase Admin SDK.
- **Persistence**: Create document in `sessions` collection with TTL.

### 5. Permission Resolution (RBAC)
- **Node**: `usePermissions` / Middleware
- **Action**: Query `users/{uid}` profile and map assigned `roles` to `APN_PERMISSIONS`.

### 6. Audit & Redirect
- **Node**: Finalization
- **Audit**: Log `AUTH_SUCCESS` with session ID.
- **Redirect**: Route user to their specific portal (Admin/Client/Staff).

## Security Operations
- **Password Reset**: Signed email link -> `auth/reset-password`.
- **Recovery**: 10 static codes generated on first MFA setup.
- **Revocation**: Global logout kills all active sessions for a specific UID.
