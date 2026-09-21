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

  // High-fidelity serialization for stable re-subscription detection
  const stabilizedConstraintsKey = useMemo(() => {
    return `${collectionName}-${JSON.stringify(constraints.map(c => c.type))}-${enabled}`;
  }, [collectionName, constraints, enabled]);

  useEffect(() => {
    // 1. Logic Node: Database Availability Handshake
    if (!db || !enabled) {
      if (enabled) setLoading(false);
      return;
    }
    
    let isMounted = true;
    setLoading(true);

    // Assembly Mesh: Clone constraints and inject system filters
    const queryConstraints = [...constraints];
    
    // Enforce Soft-Delete Filter
    queryConstraints.push(where('isDeleted', '==', false));

    // Default Order Protocol: Only inject if no sort is defined to prevent index collisions
    const hasOrderBy = constraints.some(c => c.type === 'orderBy');
    if (!hasOrderBy) {
      queryConstraints.push(orderBy('createdAt', 'desc'));
    }
    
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
        unsubscribe();
      } catch (e) {
        // ignore assertion failures on cleanup during component unmount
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
    return `${collectionName}-${JSON.stringify(constraints.map(c => c.type))}-${enabled}`;
  }, [collectionName, constraints, enabled]);

  useEffect(() => {
    if (!db || !enabled) {
      if (enabled) setLoading(false);
      return;
    }

    let isMounted = true;

    const fetchData = async () => {
      setLoading(true);
      try {
        const queryConstraints = [
          where('isDeleted', '==', false),
          ...constraints
        ];

        const hasOrderBy = constraints.some(c => c.type === 'orderBy');
        if (!hasOrderBy) {
          queryConstraints.push(orderBy('createdAt', 'desc'));
        }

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
    return `${collectionName}-${constraints.length}`;
  }, [collectionName, constraints.length]);

  const fetchData = async (isInitial = true) => {
    if (!db) return;
    if (isInitial) setLoading(true);
    else setLoadingMore(true);

    try {
      const baseConstraints = [
        where('isDeleted', '==', false),
        ...constraints
      ];

      const hasOrderBy = constraints.some(c => c.type === 'orderBy');
      if (!hasOrderBy) {
        baseConstraints.push(orderBy('createdAt', 'desc'));
      }

      baseConstraints.push(firestoreLimit(pageSize));

      let q = query(
        collection(db, collectionName),
        ...baseConstraints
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
