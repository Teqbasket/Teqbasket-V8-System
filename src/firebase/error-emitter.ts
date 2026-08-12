import { FirestorePermissionError } from './errors';

/**
 * APN Intelligence Mesh - Error Propagation Kernel
 * Orchestrates clinical delivery of security alerts to the UI listener.
 */

type ErrorListener = (error: FirestorePermissionError) => void;

class ErrorEmitter {
  private listeners: Set<ErrorListener> = new Set();

  on(callback: ErrorListener) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  emit(error: FirestorePermissionError) {
    this.listeners.forEach((listener) => listener(error));
  }
}

export const errorEmitter = new ErrorEmitter();
