
'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  doc,
  limit as firestoreLimit,
  startAfter,
  getDocs,
  queryEqual,
  type QueryConstraint,
  type QueryDocumentSnapshot,
  type DocumentData
} from 'firebase/firestore';
import { db } from '@/core/firebase/client';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/**
 * APN Business OS - Registry Synchronization Mesh
 * 
 * Hardened for Next.js 15 and Google Cloud Workstation environments.
 * Implements clinical constraint stabilization to prevent "ca9" assertion failures.
 */

/**
 * High-Fidelity Real-time Listener.
 * Use ONLY for data requiring instantaneous propagation (Chat, Active Missions, Notifications).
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

  const activeListenerRef = useRef<string | null>(null);
  const lastQueryRef = useRef<any>(null);

  // --- CONSTRAINT STABILIZATION MESH ---
  // Forensicially stabilize the incoming constraints array to prevent redundant effect triggers
  const stabilizedConstraintsKey = useMemo(() => {
    return constraints.map(c => {
      const internal = c as any;
      // Capture structural segments to form a stable identity for the query
      const field = internal._field?.segments?.join('.') || internal.fieldPath || 'unknown';
      return `${internal.type}_${field}_${internal._op}_${internal._value}_${internal._direction}`;
    }).join('|');
  }, [constraints]);

  useEffect(() => {
    // 1. Guard Handshake
    if (!db || !enabled) {
      if (enabled) setLoading(false);
      return;
    }
    
    let isMounted = true;
    const currentListenerId = Math.random().toString(36).substring(7);

    // 2. Query Synthesis
    const queryConstraints = [...constraints];
    
    // Forensic check for soft-delete filter
    const hasIsDeleted = constraints.some(c => {
      const internal = c as any;
      const field = internal._field?.segments?.join('.') || internal.fieldPath || '';
      return field === 'isDeleted';
    });
    
    if (!hasIsDeleted) {
      queryConstraints.unshift(where('isDeleted', '==', false));
    }

    const hasOrderBy = constraints.some(c => {
      const internal = c as any;
      return internal.type === 'orderBy';
    });
    
    if (!hasOrderBy) {
      queryConstraints.push(orderBy('createdAt', 'desc'));
    }
    
    queryConstraints.push(firestoreLimit(dataLimit));

    let currentQuery;
    try {
      currentQuery = query(collection(db, collectionName), ...queryConstraints);
    } catch (err) {
      if (isMounted) {
        setError(err as Error);
        setLoading(false);
      }
      return;
    }

    // 3. Stabilization: Prevent redundant listener re-initialization (Bypasses ca9 error)
    if (lastQueryRef.current && queryEqual(currentQuery, lastQueryRef.current)) {
      if (!loading) return;
    }

    activeListenerRef.current = currentListenerId;
    lastQueryRef.current = currentQuery;

    try {
      setLoading(true);
      const unsubscribe = onSnapshot(currentQuery, 
        (snapshot) => {
          if (!isMounted || activeListenerRef.current !== currentListenerId) return;
          
          const items = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as T[];
          
          setData(items);
          setLoading(false);
          setError(null);
        },
        async (err) => {
          if (!isMounted || activeListenerRef.current !== currentListenerId) return;
          
          if (err.code === 'permission-denied') {
            const permissionError = new FirestorePermissionError({
              path: collectionName,
              operation: 'list',
            });
            errorEmitter.emit('permission-error', permissionError);
          } else {
            console.error(`[REGISTRY SYNC] Listener Error (${collectionName}):`, err.message);
          }
          
          setError(err as Error);
          setLoading(false);
        }
      );

      return () => {
        isMounted = false;
        unsubscribe();
      };
    } catch (err) {
      if (isMounted) {
        setError(err as Error);
        setLoading(false);
      }
    }
  }, [collectionName, stabilizedConstraintsKey, dataLimit, enabled]);

  return { data, loading, error };
}

/**
 * Clinical One-Time Fetch.
 * Use for static or slow-changing registries (Clients, Staff, Historical Stats).
 */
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
    return constraints.map(c => {
      const internal = c as any;
      const field = internal._field?.segments?.join('.') || internal.fieldPath || 'unknown';
      return `${internal.type}_${field}_${internal._op}_${internal._value}_${internal._direction}`;
    }).join('|');
  }, [constraints]);

  useEffect(() => {
    if (!db || !enabled) {
      if (enabled) setLoading(false);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        const queryConstraints = [...constraints];
        
        const hasIsDeleted = constraints.some(c => {
          const internal = c as any;
          const field = internal._field?.segments?.join('.') || internal.fieldPath || '';
          return field === 'isDeleted';
        });
        
        if (!hasIsDeleted) {
          queryConstraints.unshift(where('isDeleted', '==', false));
        }

        const hasOrderBy = constraints.some(c => {
          const internal = c as any;
          return internal.type === 'orderBy';
        });
        
        if (!hasOrderBy) queryConstraints.push(orderBy('createdAt', 'desc'));
        queryConstraints.push(firestoreLimit(dataLimit));

        const q = query(collection(db, collectionName), ...queryConstraints);
        const snapshot = await getDocs(q);
        const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as T[];
        setData(items);
        setError(null);
      } catch (err: any) {
        if (err.code === 'permission-denied') {
          errorEmitter.emit('permission-error', new FirestorePermissionError({ path: collectionName, operation: 'list' }));
        }
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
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
    
    const unsubscribe = onSnapshot(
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
      async (err) => {
        if (!isMounted) return;
        
        if (err.code === 'permission-denied') {
          const permissionError = new FirestorePermissionError({
            path: `${collectionName}/${docId}`,
            operation: 'get',
          });
          errorEmitter.emit('permission-error', permissionError);
        }

        setError(err as Error);
        setLoading(false);
      }
    );

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [collectionName, docId]);

  return { data, loading, error };
}

export function usePaginatedFetchMesh<T>(
  collectionName: string,
  constraints: QueryConstraint[] = [],
  pageSize: number = 20
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [lastDoc, setLastDoc] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const stabilizedConstraintsKey = useMemo(() => {
    return constraints.map(c => {
      const internal = c as any;
      const field = internal._field?.segments?.join('.') || internal.fieldPath || 'unknown';
      return `${internal.type}_${field}_${internal._op}_${internal._value}_${internal._direction}`;
    }).join('|');
  }, [constraints]);

  const fetchData = async (isInitial = true) => {
    if (!db) return;
    
    if (isInitial) setLoading(true);
    else setLoadingMore(true);

    try {
      let q = query(
        collection(db, collectionName),
        where('isDeleted', '==', false),
        ...constraints,
        orderBy('createdAt', 'desc'),
        firestoreLimit(pageSize)
      );

      if (!isInitial && lastDoc) {
        q = query(q, startAfter(lastDoc));
      }

      const snapshot = await getDocs(q);
      const newItems = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as T[];
      
      setData(prev => isInitial ? newItems : [...prev, ...newItems]);
      setLastDoc(snapshot.docs[snapshot.docs.length - 1] || null);
      setHasMore(snapshot.docs.length === pageSize);
      setError(null);
    } catch (err: any) {
      if (err.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({
          path: collectionName,
          operation: 'list',
        });
        errorEmitter.emit('permission-error', permissionError);
      }
      setError(err as Error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchData(true);
  }, [collectionName, stabilizedConstraintsKey, pageSize]);

  return { 
    data, 
    loading, 
    loadingMore, 
    hasMore, 
    error,
    loadMore: () => fetchData(false),
    refresh: () => fetchData(true)
  };
}
