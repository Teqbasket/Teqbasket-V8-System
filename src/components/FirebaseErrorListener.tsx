'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';

/**
 * APN Security Overlay Listener
 * Catches forensic permission errors and surfaces them to the development environment.
 */
export function FirebaseErrorListener() {
  useEffect(() => {
    const unsubscribe = errorEmitter.on((error) => {
      // In development mode, we promote this to an uncaught exception 
      // to trigger the high-fidelity Next.js error overlay.
      if (process.env.NODE_ENV === 'development') {
        setTimeout(() => {
          console.error('[SECURITY MESH] Node Access Denied:', JSON.stringify(error.context, null, 2));
          throw error;
        }, 0);
      }
    });
    return unsubscribe;
  }, []);

  return null;
}