'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';

/**
 * APN Security Overlay Listener
 * Catches forensic permission errors and surfaces them to the development environment.
 * Synchronized with the 'permission-error' channel node.
 */
export function FirebaseErrorListener() {
  useEffect(() => {
    // 1. Logic Node: Identity Registry Handshake
    // Subscribe specifically to the permission-error channel for high-fidelity debugging.
    const unsubscribe = errorEmitter.on('permission-error', (error) => {
      // In development mode, we promote this to an uncaught exception 
      // to trigger the high-fidelity Next.js error overlay.
      if (process.env.NODE_ENV === 'development') {
        // We use a small timeout to ensure the error is thrown outside the current call stack
        // for better rendering in the dev overlay.
        setTimeout(() => {
          console.error('[SECURITY MESH] Node Access Denied:', JSON.stringify(error.context || {}, null, 2));
          throw error;
        }, 0);
      }
    });
    
    return unsubscribe;
  }, []);

  return null;
}
