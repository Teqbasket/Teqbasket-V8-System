
'use client';

import { useContext } from 'react';
import { AudioContext } from '@/components/audio-provider';

/**
 * APN Audio Telemetry Hook
 * Provides a clinical interface for triggering system sounds.
 */

export type SoundNode = 'SENT' | 'RECEIVED' | 'NOTIFICATION' | 'URGENT';

export function useAudio() {
  const context = useContext(AudioContext);

  if (!context) {
    throw new Error('useAudio must be used within an AudioProvider');
  }

  const { playSound, preferences, updatePreferences } = context;

  const triggerSound = (node: SoundNode) => {
    playSound(node);
  };

  return {
    triggerSound,
    preferences,
    updatePreferences,
    isMuted: preferences.masterMute,
    volume: preferences.volume
  };
}
