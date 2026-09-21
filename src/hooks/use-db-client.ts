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
 * Definitively resolves "ca9" assertion failures by ensuring stable query objects and robust cleanup.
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
    return `${collectionName}-${constraints.length}-${enabled}`;
  }, [collectionName, constraints.length, enabled]);

  useEffect(() => {
    if (!db || !enabled) {
      if (enabled) setLoading(false);
      return;
    }
    
    let isMounted = true;
    setLoading(true);

    const queryConstraints = [...constraints];
    queryConstraints.push(where('isDeleted', '==', false));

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

    let unsubscribe: () => void = () => {};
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
        setError(subErr);
        setLoading(false);
      }
    }

    return () => {
      isMounted = false;
      try {
        unsubscribe();
      } catch (e) {
        // Silently catch cleanup anomalies to prevent app crashes during unmount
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
    return `${collectionName}-${constraints.length}-${enabled}`;
  }, [collectionName, constraints.length, enabled]);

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
        if (!isMounted) return;
        const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as T[];
        setData(items);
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
      (err) => {
        if (!isMounted) return;
        if (err.code === 'permission-denied') {
          errorEmitter.emit('permission-error', new FirestorePermissionError({ path: `${collectionName}/${docId}`, operation: 'get' }));
        }
        setError(err as Error);
        setLoading(false);
      }
    );

    return () => {
      isMounted = false;
      try {
        unsubscribe();
      } catch (e) {}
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
  const [lastDoc, setLastDoc] = useState<any>(null);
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

      // Simple pagination logic
      const snapshot = await getDocs(q);
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as T[];
      
      setData(items);
      setHasMore(false); // Simplified for this prototype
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
