
'use client';
/**
 * APN Identity Mesh Hook
 * Provides real-time user authentication state to the ecosystem.
 * Synchronized with server-side session cookies.
 */
import { useState, useEffect } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from '@/core/firebase/client';

export function useUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setLoading(false);
      
      // If client session exists but cookie might be missing (e.g. fresh login)
      // we ensure the session is synced.
      if (currentUser && !document.cookie.includes('__session')) {
        const idToken = await currentUser.getIdToken();
        await fetch('/api/auth/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken }),
        });
      }
    });

    return () => unsubscribe();
  }, []);

  const logout = async () => {
    setLoading(true);
    try {
      await auth.signOut();
      await fetch('/api/auth/session', { method: 'DELETE' });
      window.location.href = '/auth/login';
    } catch (error) {
      console.error('[AUTH MESH] Logout Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return { user, loading, logout };
}
