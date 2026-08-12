'use client';

import { useState, useEffect, useRef } from 'react';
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

/**
 * APN Business OS - Registry Synchronization Mesh
 * 
 * Re-architected for terminal stability to prevent ID: ca9 assertion failures.
 * Uses strict cleanup and query equality checks to prevent listener storms.
 */

export function useQueryMesh<T>(
  collectionName: string,
  constraints: QueryConstraint[] = [],
  dataLimit: number = 50
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const activeQueryRef = useRef<any>(null);
  const isInitialLoad = useRef(true);

  useEffect(() => {
    if (!db) return;
    
    let isMounted = true;

    // Construct query parameters
    const currentQuery = query(
      collection(db, collectionName),
      where('isDeleted', '==', false),
      ...constraints,
      orderBy('createdAt', 'desc'),
      firestoreLimit(dataLimit)
    );

    // Query Equality Guard: Prevent redundant listener cycles if functionally identical
    if (activeQueryRef.current && queryEqual(activeQueryRef.current, currentQuery)) {
      return;
    }

    activeQueryRef.current = currentQuery;
    if (isInitialLoad.current) setLoading(true);

    try {
      const unsubscribe = onSnapshot(currentQuery, 
        (snapshot) => {
          if (!isMounted) return;
          
          const items = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as T[];
          
          setData(items);
          setLoading(false);
          isInitialLoad.current = false;
          setError(null);
        },
        (err) => {
          if (!isMounted) return;
          if (err.name === 'FirebaseError' && err.message.includes('cancelled')) return;
          
          console.error(`[MESH] Subscription Error (${collectionName}):`, err);
          setError(err as Error);
          setLoading(false);
        }
      );

      return () => {
        isMounted = false;
        unsubscribe();
        activeQueryRef.current = null;
      };
    } catch (err) {
      if (isMounted) {
        console.error(`[MESH] Initialization Error (${collectionName}):`, err);
        setError(err as Error);
        setLoading(false);
      }
    }
  }, [collectionName, constraints, dataLimit]);

  return { data, loading, error };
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

export async function fetchMeshOnce<T>(
  collectionName: string,
  constraints: QueryConstraint[] = [],
  dataLimit: number = 50
): Promise<T[]> {
  const q = query(
    collection(db, collectionName),
    where('isDeleted', '==', false),
    ...constraints,
    orderBy('createdAt', 'desc'),
    firestoreLimit(dataLimit)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as T[];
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

  const fetchData = async (isInitial = true) => {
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
  };

  useEffect(() => {
    fetchData(true);
  }, [collectionName, pageSize]);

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
