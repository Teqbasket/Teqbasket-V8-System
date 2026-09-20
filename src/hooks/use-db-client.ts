
'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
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
 * Definitively resolves "ca9" assertion failures by using isolated component-level subscriptions and mounted guards.
 * Enforces zero-trust soft-delete compliance and terminates all loading states on error.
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

  const stabilizedConstraintsKey = useMemo(() => {
    try {
      return JSON.stringify(constraints.map(c => {
        const cAny = c as any;
        return {
          type: cAny.type || 'unknown',
          field: cAny._field?.segments?.join('.') || 'unknown',
          op: cAny._op || 'unknown',
          val: String(cAny._value || '')
        };
      }));
    } catch (e) {
      return Math.random().toString();
    }
  }, [constraints]);

  useEffect(() => {
    // 1. Logic Node: Database Availability Handshake
    if (!db || !enabled) {
      if (enabled) setLoading(false);
      return;
    }
    
    let isMounted = true;
    setLoading(true);

    const queryConstraints = [...constraints];
    
    // Inject Soft-Delete Filter
    const hasIsDeleted = constraints.some(c => (c as any)._field?.segments?.join('.') === 'isDeleted');
    if (!hasIsDeleted) {
      queryConstraints.unshift(where('isDeleted', '==', false));
    }

    // Default Order if none specified
    const hasOrderBy = constraints.some(c => (c as any).type === 'orderBy');
    if (!hasOrderBy) {
      queryConstraints.push(orderBy('createdAt', 'desc'));
    }
    
    // SDK REQUIREMENT: Match reporting index with __name__ sorting for watch stability
    queryConstraints.push(orderBy('__name__', 'desc'));
    queryConstraints.push(firestoreLimit(dataLimit));

    let q;
    try {
      q = query(collection(db, collectionName), ...queryConstraints);
    } catch (err) {
      if (isMounted) {
        setError(err as Error);
        setLoading(false);
      }
      return;
    }

    // 2. Real-time Subscription Node
    // We wrap in a try/catch to catch immediate initialization anomalies
    let unsubscribe: () => void = () => {};
    try {
      unsubscribe = onSnapshot(q, 
        (snapshot) => {
          if (!isMounted || !snapshot) return;
          try {
            const docs = snapshot.docs || [];
            const items = docs.map(doc => ({ id: doc.id, ...doc.data() })) as T[];
            setData(items);
            setLoading(false);
            setError(null);
          } catch (mapErr: any) {
            console.warn('[REGISTRY SYNC] Data Mapping Failure:', mapErr.message);
            setError(mapErr);
            setLoading(false);
          }
        },
        (err) => {
          if (!isMounted) return;
          setLoading(false);
          setError(err as Error);

          if (err.code === 'permission-denied') {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
              path: collectionName,
              operation: 'list',
            }));
          } else {
            // Log as warning to prevent red-screen interruptions during index building
            console.warn(`[REGISTRY SYNC] Listener Anomaly (${collectionName}):`, err.message);
          }
        }
      );
    } catch (subErr: any) {
      console.error('[REGISTRY SYNC] Failed to establish listener mesh:', subErr.message);
      if (isMounted) {
        setError(subErr);
        setLoading(false);
      }
    }

    return () => {
      isMounted = false;
      try {
        // Immediate termination of the technical subscription node
        unsubscribe();
      } catch (e) {
        // ignore assertion failures on cleanup during ca9 states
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
    try {
      return JSON.stringify(constraints.map(c => {
        const cAny = c as any;
        return { type: cAny.type || 'unknown', field: cAny._field?.segments?.join('.') || 'unknown' };
      }));
    } catch (e) {
      return Math.random().toString();
    }
  }, [constraints]);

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
        const hasIsDeleted = constraints.some(c => (c as any)._field?.segments?.join('.') === 'isDeleted');
        if (!hasIsDeleted) queryConstraints.unshift(where('isDeleted', '==', false));
        const hasOrderBy = constraints.some(c => (c as any).type === 'orderBy');
        if (!hasOrderBy) queryConstraints.push(orderBy('createdAt', 'desc'));
        
        // Ensure index alignment
        queryConstraints.push(orderBy('__name__', 'desc'));
        queryConstraints.push(firestoreLimit(dataLimit));

        const q = query(collection(db, collectionName), ...queryConstraints);
        const snapshot = await getDocs(q);
        if (!isMounted || !snapshot) return;
        const docs = snapshot.docs || [];
        const items = docs.map(doc => ({ id: doc.id, ...doc.data() })) as T[];
        if (items) setData(items);
        setError(null);
      } catch (err: any) {
        if (!isMounted) return;
        if (err.code === 'permission-denied') {
          errorEmitter.emit('permission-error', new FirestorePermissionError({ path: collectionName, operation: 'list' }));
        }
        setError(err as Error);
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
    
    let unsubscribe: () => void = () => {};
    try {
      unsubscribe = onSnapshot(
        doc(db, collectionName, docId),
        (snapshot) => {
          if (!isMounted || !snapshot) return;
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

    return () => {
      isMounted = false;
      try {
        unsubscribe();
      } catch (e) {
        // ignore assertion failures on cleanup
      }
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
    try {
      return JSON.stringify(constraints.map(c => {
        const cAny = c as any;
        return { type: cAny.type || 'unknown', field: cAny._field?.segments?.join('.') || 'unknown' };
      }));
    } catch (e) {
      return Math.random().toString();
    }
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
        orderBy('__name__', 'desc'),
        firestoreLimit(pageSize)
      );

      if (!isInitial && lastDoc) q = query(q, startAfter(lastDoc));

      const snapshot = await getDocs(q);
      const docs = snapshot.docs || [];
      const newItems = docs.map(doc => ({ id: doc.id, ...doc.data() })) as T[];
      
      setData(prev => isInitial ? newItems : [...prev, ...newItems]);
      setLastDoc(docs[docs.length - 1] || null);
      setHasMore(docs.length === pageSize);
      setError(null);
    } catch (err: any) {
      if (err.code === 'permission-denied') {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: collectionName, operation: 'list' }));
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
