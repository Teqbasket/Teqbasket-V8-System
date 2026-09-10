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
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setLoading(false);
      
      /**
       * WORKSTATION STABILIZATION:
       * We check for a JS-readable 'active' flag to prevent an infinite fetch loop.
       * The primary '__session' cookie is httpOnly and invisible to document.cookie.
       */
      if (currentUser && !document.cookie.includes('__apn_session_active=true')) {
        try {
          const idToken = await currentUser.getIdToken();
          await fetch('/api/auth/session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idToken }),
          });
        } catch (e) {
          console.warn('[AUTH MESH] Background session sync failed', e);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const logout = async () => {
    setLoading(true);
    try {
      if (auth) await auth.signOut();
      await fetch('/api/auth/session', { method: 'DELETE' });
      // Clear the active flag
      document.cookie = '__apn_session_active=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
      window.location.href = '/auth/login';
    } catch (error) {
      console.error('[AUTH MESH] Logout Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return { user, loading, logout };
}
