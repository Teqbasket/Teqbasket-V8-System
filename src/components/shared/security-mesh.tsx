
'use client';

import { useEffect } from 'react';

/**
 * @fileOverview SecurityMesh component to disable right-click and inspection shortcuts.
 * This provides a basic layer of protection for the V8 Ecosystem UI.
 */
export function SecurityMesh() {
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // Disable F12
      if (e.key === 'F12') {
        e.preventDefault();
      }

      // Disable Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C (Inspect, Console, Elements)
      if (
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        (e.key === 'I' || e.key === 'J' || e.key === 'C' || e.key === 'i' || e.key === 'j' || e.key === 'c')
      ) {
        e.preventDefault();
      }

      // Disable Ctrl+U (View Source)
      if ((e.ctrlKey || e.metaKey) && (e.key === 'u' || e.key === 'U')) {
        e.preventDefault();
      }

      // Mac equivalents (Cmd+Option+I, Cmd+Option+J)
      if (
        e.metaKey &&
        e.altKey &&
        (e.key === 'i' || e.key === 'j' || e.key === 'I' || e.key === 'J')
      ) {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return null;
}
