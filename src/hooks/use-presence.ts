'use client';

import { useState, useEffect } from 'react';
import { useDocMesh } from './use-db-client';
import { differenceInSeconds } from 'date-fns';

/**
 * APN Presence Resolution Hook
 * 
 * Forensicially determines the "Online" status of a target identity node.
 * An identity is considered ONLINE if:
 * 1. The presence.isOnline flag is TRUE.
 * 2. The presence.lastActive node is within the 100-second temporal window.
 */
export function usePresence(uid: string | undefined) {
  const { data: userDoc, loading } = useDocMesh<any>('users', uid || '');
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    if (!userDoc?.presence) {
      setIsOnline(false);
      return;
    }

    const checkStatus = () => {
      const presence = userDoc.presence;
      
      // Clinical Check 1: Explicit flag
      if (presence.isOnline !== true) {
        setIsOnline(false);
        return;
      }

      // Clinical Check 2: Temporal Terminus
      let lastActiveDate: Date | null = null;
      if (presence.lastActive?.toDate) {
        lastActiveDate = presence.lastActive.toDate();
      } else if (presence.lastActive) {
        lastActiveDate = new Date(presence.lastActive);
      }

      if (!lastActiveDate || isNaN(lastActiveDate.getTime())) {
        setIsOnline(false);
        return;
      }

      const diffSeconds = Math.floor((Date.now() - lastActiveDate.getTime()) / 1000);
      
      // We allow a 100-second window to account for the 45-second heartbeat cycle + network latency.
      setIsOnline(diffSeconds < 100);
    };

    checkStatus();
    
    // UI Update interval to handle elapsed time without Firestore pings
    const interval = setInterval(checkStatus, 20000); 
    return () => clearInterval(interval);
  }, [userDoc]);

  return { isOnline, loading };
}
