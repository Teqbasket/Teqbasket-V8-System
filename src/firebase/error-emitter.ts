import { FirestorePermissionError } from './errors';

/**
 * APN Intelligence Mesh - Error Propagation Kernel
 * Orchestrates clinical delivery of security alerts to the UI listener.
 * Hardened to support channel-based dispatches.
 */

type ErrorListener = (error: FirestorePermissionError) => void;

class ErrorEmitter {
  private listeners: Record<string, Set<ErrorListener>> = {};

  /**
   * Subscribes a listener to a specific diagnostic channel.
   */
  on(channel: 'permission-error', callback: ErrorListener) {
    if (!this.listeners[channel]) {
      this.listeners[channel] = new Set();
    }
    this.listeners[channel].add(callback);
    return () => this.listeners[channel].delete(callback);
  }

  /**
   * Dispatches a forensic error node to all active channel listeners.
   */
  emit(channel: 'permission-error', error: FirestorePermissionError) {
    if (this.listeners[channel]) {
      this.listeners[channel].forEach((listener) => listener(error));
    }
  }
}

export const errorEmitter = new ErrorEmitter();
