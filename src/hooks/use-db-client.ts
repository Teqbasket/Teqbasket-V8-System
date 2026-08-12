'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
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

/**
 * APN Business OS - One-time Fetch Mesh
 */
export function useFetchMesh<T>(
  collectionName: string,
  constraints: QueryConstraint[] = [],
  dataLimit: number = 50
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, collectionName),
        where('isDeleted', '==', false),
        ...constraints,
        orderBy('createdAt', 'desc'),
        firestoreLimit(dataLimit)
      );

      const snapshot = await getDocs(q);
      const items = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as T[];
      setData(items);
      setError(null);
    } catch (err) {
      console.error(`[FETCH] Error (${collectionName}):`, err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, [collectionName, constraints.length, dataLimit]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refresh: fetchData };
}

/**
 * APN Business OS - Client Query Mesh (Real-time)
 * 
 * Re-architected for stability to prevent ID: ca9 assertion failures.
 * Uses strict cleanup and memoized query references.
 */
export function useQueryMesh<T>(
  collectionName: string,
  constraints: QueryConstraint[] = [],
  dataLimit: number = 50
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // We use constraints.length as a primary proxy for stability.
  // Note: Components should useMemo their constraints for optimal stability.
  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    
    try {
      const q = query(
        collection(db, collectionName),
        where('isDeleted', '==', false),
        ...constraints,
        orderBy('createdAt', 'desc'),
        firestoreLimit(dataLimit)
      );

      const unsubscribe = onSnapshot(q, 
        (snapshot) => {
          if (!isMounted) return;
          const items = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as T[];
          setData(items);
          setLoading(false);
        },
        (err) => {
          if (!isMounted) return;
          console.error(`[MESH] Subscription Error (${collectionName}):`, err);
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
        console.error(`[MESH] Initialization Error (${collectionName}):`, err);
        setError(err as Error);
        setLoading(false);
      }
    }
  }, [collectionName, constraints.length, dataLimit]);

  return { data, loading, error };
}

/**
 * APN Business OS - Document Synchronization Node
 */
export function useDocMesh<T>(collectionName: string, docId: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!docId) {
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
      },
      (err) => {
        if (!isMounted) return;
        console.error(`[MESH] Document Sync Error (${collectionName}/${docId}):`, err);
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

/**
 * APN Business OS - Paginated One-time Fetch Mesh
 */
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

  const fetchData = useCallback(async (isInitial = true) => {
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
    } catch (err) {
      console.error(`[PAGINATED] Error (${collectionName}):`, err);
      setError(err as Error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [collectionName, constraints.length, pageSize, lastDoc]);

  useEffect(() => {
    fetchData(true);
  }, [collectionName, constraints.length, pageSize]);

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
