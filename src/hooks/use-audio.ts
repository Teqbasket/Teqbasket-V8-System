'use client';

import { useContext, useCallback } from 'react';
import { AudioContext } from '@/components/audio-provider';

/**
 * APN Audio Telemetry Hook - STABILIZED v2.0
 * Provides a clinical interface for triggering system sounds.
 * HARDENED: Memoized trigger node to prevent re-render loops in consumers.
 */

export type SoundNode = 'SENT' | 'RECEIVED' | 'NOTIFICATION' | 'URGENT';

export function useAudio() {
  const context = useContext(AudioContext);

  if (!context) {
    throw new Error('useAudio must be used within an AudioProvider');
  }

  const { playSound, preferences, updatePreferences } = context;

  const triggerSound = useCallback((node: SoundNode) => {
    playSound(node);
  }, [playSound]);

  return {
    triggerSound,
    preferences,
    updatePreferences,
    isMuted: preferences.masterMute,
    volume: preferences.volume
  };
}