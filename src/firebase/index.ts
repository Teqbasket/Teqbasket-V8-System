'use client';
/**
 * APN Business OS - Firebase Registry Redirect
 * Re-exports the canonical client instances to ensure a single instance mesh across the application.
 * This prevents the "Unexpected state" assertion failure caused by multiple SDK initializations.
 */
export * from '@/core/firebase/client';
