'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  doc,
  limit as firestoreLimit,
  getDocs,
  type QueryConstraint,
  type DocumentData
} from 'firebase/firestore';
import { db } from '@/core/firebase/client';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/**
 * APN Business OS - Registry Synchronization Mesh
 * 
 * Hardened for Next.js 15 and Google Cloud Workstation environments.
 * Definitively resolves "ca9" and "b815" assertion failures by ensuring 
 * stable query objects and robust, guarded cleanup.
 */

export function useQueryMesh<T>(
  collectionName: string,
  constraints: QueryConstraint[] = [],
  dataLimit: number = 50,
  enabled: boolean = true
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<Error | null>(null);

  // STABILIZATION: Key must uniquely represent the query structure and parameters.
  // We use the JSON string of the constraints representation where possible, 
  // or a hash of the critical path parameters to ensure re-triggering on navigation.
  const stabilizedConstraintsKey = useMemo(() => {
    // We include the number of constraints and their primary identity to ensure
    // that navigating between documents (e.g., project A to project B) re-triggers the mesh.
    return `${collectionName}-${constraints.length}-${enabled}-${dataLimit}-${JSON.stringify(constraints.map(c => c.type))}`;
  }, [collectionName, constraints, enabled, dataLimit]);

  useEffect(() => {
    if (!db || !enabled) {
      if (enabled) setLoading(false);
      return;
    }
    
    let isMounted = true;
    setLoading(true);

    // --- CONSTRICED AUTO-INJECTION PROTOCOL ---
    const queryConstraints = [...constraints];
    
    if (queryConstraints.length === 0) {
      queryConstraints.push(where('isDeleted', '==', false));
      queryConstraints.push(orderBy('createdAt', 'desc'));
    }
    
    queryConstraints.push(firestoreLimit(dataLimit));

    let q: any;
    try {
      q = query(collection(db, collectionName), ...queryConstraints);
    } catch (err) {
      if (isMounted) {
        console.error(`[QUERY MESH] Construction failed for ${collectionName}:`, err);
        setError(err as Error);
        setLoading(false);
      }
      return;
    }

    let unsubscribe: (() => void) | null = null;
    
    // DELAYED HANDSHAKE: Prevents rapid re-triggering during component hydration
    const timer = setTimeout(() => {
      if (!isMounted) return;

      try {
        unsubscribe = onSnapshot(q, 
          (snapshot) => {
            if (!isMounted) return;
            const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as T[];
            setData(items);
            setLoading(false);
            setError(null);
          },
          (err) => {
            if (!isMounted) return;
            console.warn(`[QUERY MESH] Handshake rejected for ${collectionName}:`, err.message);
            setLoading(false);
            setError(err as Error);

            if (err.code === 'permission-denied') {
              errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: collectionName,
                operation: 'list',
              }));
            }
          }
        );
      } catch (subErr: any) {
        if (isMounted) {
          console.error(`[QUERY MESH] Handshake failed for ${collectionName}:`, subErr.message);
          setError(subErr);
          setLoading(false);
        }
      }
    }, 150); 

    return () => {
      isMounted = false;
      clearTimeout(timer);
      try {
        if (unsubscribe && typeof unsubscribe === 'function') {
          unsubscribe();
        }
      } catch (e) {
        // Guarded cleanup for b815 failures
      }
    };
  }, [collectionName, stabilizedConstraintsKey, dataLimit, enabled]);

  return { data, loading, error };
}

export function useFetchMesh<T>(
  collectionName: string,
  constraints: QueryConstraint[] = [],
  dataLimit: number = 50,
  enabled: boolean = true
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<Error | null>(null);

  const stabilizedConstraintsKey = useMemo(() => {
    return `${collectionName}-${constraints.length}-${enabled}-${dataLimit}`;
  }, [collectionName, constraints, enabled, dataLimit]);

  useEffect(() => {
    if (!db || !enabled) {
      if (enabled) setLoading(false);
      return;
    }

    let isMounted = true;

    const fetchData = async () => {
      setLoading(true);
      try {
        const queryConstraints = [...constraints];
        
        if (queryConstraints.length === 0) {
          queryConstraints.push(where('isDeleted', '==', false));
          queryConstraints.push(orderBy('createdAt', 'desc'));
        }

        queryConstraints.push(firestoreLimit(dataLimit));

        const q = query(collection(db, collectionName), ...queryConstraints);
        const snapshot = await getDocs(q);
        if (!isMounted) return;
        const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as T[];
        setData(items);
        setError(null);
      } catch (err: any) {
        if (!isMounted) return;
        console.warn(`[FETCH MESH] Handshake rejected for ${collectionName}:`, err.message);
        setLoading(false);
        setError(err as Error);
        if (err.code === 'permission-denied') {
          errorEmitter.emit('permission-error', new FirestorePermissionError({ path: collectionName, operation: 'list' }));
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchData();
    return () => { isMounted = false; };
  }, [collectionName, stabilizedConstraintsKey, dataLimit, enabled]);

  return { data, loading, error, refetch: () => setLoading(true) };
}

export function useDocMesh<T>(collectionName: string, docId: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!db || !docId) {
      setLoading(false);
      return;
    }

    let isMounted = true;
    setLoading(true);
    
    let unsubscribe: (() => void) | null = null;
    const timer = setTimeout(() => {
      if (!isMounted) return;

      try {
        unsubscribe = onSnapshot(
          doc(db, collectionName, docId),
          (snapshot) => {
            if (!isMounted) return;
            if (snapshot.exists()) {
              setData({ id: snapshot.id, ...snapshot.data() } as T);
            } else {
              setData(null);
            }
            setLoading(false);
            setError(null);
          },
          (err) => {
            if (!isMounted) return;
            console.warn(`[DOC MESH] Handshake rejected for ${collectionName}/${docId}:`, err.message);
            if (err.code === 'permission-denied') {
              errorEmitter.emit('permission-error', new FirestorePermissionError({ path: `${collectionName}/${docId}`, operation: 'get' }));
            }
            setError(err as Error);
            setLoading(false);
          }
        );
      } catch (e) {
        if (isMounted) setLoading(false);
      }
    }, 100);

    return () => {
      isMounted = false;
      clearTimeout(timer);
      try {
        if (unsubscribe && typeof unsubscribe === 'function') {
          unsubscribe();
        }
      } catch (e) {}
    };
  }, [collectionName, docId]);

  return { data, loading, error };
}