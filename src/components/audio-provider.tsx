'use client';

import React, { createContext, useState, useEffect, useRef, useCallback } from 'react';
import type { AudioPreferences } from '@/types/domain';
import { useUser } from '@/hooks/use-user';
import { db } from '@/core/firebase/client';
import { doc, onSnapshot } from 'firebase/firestore';

/**
 * APN Audio Orchestration Mesh - STABILIZED v2.0
 * Manages global audio state, user preferences, and browser constraints.
 * RECALIBRATED: Memoized dispatch nodes to prevent ecosystem re-render loops.
 */

interface AudioContextType {
  preferences: AudioPreferences;
  playSound: (type: 'SENT' | 'RECEIVED' | 'NOTIFICATION' | 'URGENT') => void;
  updatePreferences: (newPrefs: Partial<AudioPreferences>) => void;
}

export const AudioContext = createContext<AudioContextType | null>(null);

const DEFAULT_PREFS: AudioPreferences = {
  masterMute: false,
  volume: 0.5,
  enableSent: true,
  enableReceived: true,
  enableNotifications: true,
  enableUrgent: true,
};

const SOUND_URLS = {
  SENT: 'https://cdn.freesound.org/previews/242/242503_4414120-lq.mp3',
  RECEIVED: 'https://cdn.freesound.org/previews/242/242504_4414120-lq.mp3',
  NOTIFICATION: 'https://cdn.freesound.org/previews/242/242502_4414120-lq.mp3',
  URGENT: 'https://cdn.freesound.org/previews/242/242501_4414120-lq.mp3',
};

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const { user } = useUser();
  const [preferences, setPreferences] = useState<AudioPreferences>(DEFAULT_PREFS);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const audioElements = useRef<Record<string, HTMLAudioElement>>({});

  // 1. Synchronize Preferences with Identity Mesh
  useEffect(() => {
    if (!user || !db) return;
    
    let isMounted = true;
    let unsub: (() => void) | undefined;

    try {
      unsub = onSnapshot(doc(db, 'users', user.uid), (snap) => {
        if (isMounted && snap.exists() && snap.data().audioPreferences) {
          setPreferences(snap.data().audioPreferences);
        }
      }, (err) => {
        console.warn('[AUDIO MESH] Registry sync interrupted', err.message);
      });
    } catch (e) {
      console.error('[AUDIO MESH] Initialization failure', e);
    }
    
    return () => {
      isMounted = false;
      if (unsub && typeof unsub === 'function') {
        try {
          unsub();
        } catch (e) {
          // ignore ca9 assertions during cleanup
        }
      }
    };
  }, [user]);

  // 2. Initialize Audio Elements
  useEffect(() => {
    Object.entries(SOUND_URLS).forEach(([key, url]) => {
      const audio = new Audio(url);
      audio.preload = 'auto';
      audioElements.current[key] = audio;
    });
  }, []);

  // 3. Browser Autoplay Unlock Handshake
  useEffect(() => {
    const unlock = () => {
      setIsUnlocked(true);
      window.removeEventListener('click', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('click', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('click', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  const updatePreferences = useCallback(async (newPrefs: Partial<AudioPreferences>) => {
    setPreferences(prev => {
      const updated = { ...prev, ...newPrefs };
      if (user && db) {
        const { updateDoc, doc } = require('firebase/firestore');
        updateDoc(doc(db, 'users', user.uid), {
          audioPreferences: updated,
          updatedAt: new Date()
        }).catch((e: any) => console.warn('[AUDIO MESH] Sync Failure', e));
      }
      return updated;
    });
  }, [user]);

  const playSound = useCallback((type: keyof typeof SOUND_URLS) => {
    if (!isUnlocked || preferences.masterMute) return;

    // Category Toggles
    if (type === 'SENT' && !preferences.enableSent) return;
    if (type === 'RECEIVED' && !preferences.enableReceived) return;
    if (type === 'NOTIFICATION' && !preferences.enableNotifications) return;
    if (type === 'URGENT' && !preferences.enableUrgent) return;

    const audio = audioElements.current[type];
    if (audio) {
      audio.volume = preferences.volume;
      audio.currentTime = 0;
      audio.play().catch(e => console.warn('[AUDIO MESH] Play Blocked', e));
    }
  }, [isUnlocked, preferences]);

  return (
    <AudioContext.Provider value={{ preferences, playSound, updatePreferences }}>
      {children}
    </AudioContext.Provider>
  );
}