'use client';
/**
 * APN Business OS - Firebase Registry Redirect
 * Re-exports the canonical client instances to ensure a single instance mesh across the application.
 */
import { app, auth, db, storage } from '@/core/firebase/client';

export { app, auth, db, storage };

export function initializeFirebase() {
  return { app, auth, db, storage };
}

// Support for standard generic exports
export const firebaseApp = app;
export const firestore = db;
