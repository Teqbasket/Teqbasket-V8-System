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
  type QueryConstraint,
  type QueryDocumentSnapshot,
  type DocumentData
} from 'firebase/firestore';
import { db } from '@/core/firebase/client';

/**
 * APN Business OS - Registry Synchronization Mesh
 * 
 * Re-architected for terminal stability to prevent ID: ca9 assertion failures.
 * Uses strict cleanup, signature-based dependencies, and instance-guarded listeners.
 */

const DEFAULT_CONSTRAINTS: QueryConstraint[] = [];

/**
 * APN Business OS - Client Query Mesh (Real-time)
 * Optimized to prevent listener storms during Next.js Hot Module Replacement.
 */
export function useQueryMesh<T>(
  collectionName: string,
  constraints: QueryConstraint[] = DEFAULT_CONSTRAINTS,
  dataLimit: number = 50
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Track the current active listener ID to ensure clinical cleanup during HMR
  const activeListenerRef = useRef<string | null>(null);

  // Create a stable dependency key based on the query signature
  // We use the collection name and data limit. Callers MUST memoize constraints.
  const signature = `${collectionName}-${dataLimit}-${constraints.length}`;

  useEffect(() => {
    if (!db) return;
    
    let isMounted = true;
    const currentListenerId = Math.random().toString(36).substring(7);
    activeListenerRef.current = currentListenerId;
    
    setLoading(true);
    
    try {
      // 1. Synthesize stable query node
      // We apply standard ordering and isDeleted protection to all mesh queries
      const q = query(
        collection(db, collectionName),
        where('isDeleted', '==', false),
        ...constraints,
        orderBy('createdAt', 'desc'),
        firestoreLimit(dataLimit)
      );

      // 2. Initialize Real-time Subscription
      const unsubscribe = onSnapshot(q, 
        (snapshot) => {
          // Race condition check: only update if this is still the active listener node
          if (!isMounted || activeListenerRef.current !== currentListenerId) return;
          
          const items = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as T[];
          
          setData(items);
          setLoading(false);
          setError(null);
        },
        (err) => {
          if (!isMounted || activeListenerRef.current !== currentListenerId) return;
          // Silent fail for cancelled listeners to avoid error screens during HMR
          if (err.name === 'FirebaseError' && err.message.includes('cancelled')) return;
          
          console.error(`[MESH] Subscription Error (${collectionName}):`, err);
          setError(err as Error);
          setLoading(false);
        }
      );

      // 3. Clinical Cleanup Node
      return () => {
        isMounted = false;
        unsubscribe();
        if (activeListenerRef.current === currentListenerId) {
          activeListenerRef.current = null;
        }
      };
    } catch (err) {
      if (isMounted) {
        console.error(`[MESH] Initialization Error (${collectionName}):`, err);
        setError(err as Error);
        setLoading(false);
      }
    }
  }, [signature, constraints]); // Identity stabilization depends on caller memoization

  return { data, loading, error };
}

/**
 * APN Business OS - Document Synchronization Node
 */
export function useDocMesh<T>(collectionName: string, docId: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const activeListenerRef = useRef<string | null>(null);

  useEffect(() => {
    if (!db || !docId) {
      setLoading(false);
      return;
    }

    let isMounted = true;
    const currentListenerId = Math.random().toString(36).substring(7);
    activeListenerRef.current = currentListenerId;
    setLoading(true);
    
    const unsubscribe = onSnapshot(
      doc(db, collectionName, docId),
      (snapshot) => {
        if (!isMounted || activeListenerRef.current !== currentListenerId) return;
        if (snapshot.exists()) {
          setData({ id: snapshot.id, ...snapshot.data() } as T);
        } else {
          setData(null);
        }
        setLoading(false);
        setError(null);
      },
      (err) => {
        if (!isMounted || activeListenerRef.current !== currentListenerId) return;
        console.error(`[MESH] Document Sync Error (${collectionName}/${docId}):`, err);
        setError(err as Error);
        setLoading(false);
      }
    );

    return () => {
      isMounted = false;
      unsubscribe();
      if (activeListenerRef.current === currentListenerId) {
        activeListenerRef.current = null;
      }
    };
  }, [collectionName, docId]);

  return { data, loading, error };
}

/**
 * APN Business OS - One-time Fetch Mesh
 */
export async function fetchMeshOnce<T>(
  collectionName: string,
  constraints: QueryConstraint[] = DEFAULT_CONSTRAINTS,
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

/**
 * APN Business OS - Paginated One-time Fetch Mesh
 */
export function usePaginatedFetchMesh<T>(
  collectionName: string,
  constraints: QueryConstraint[] = DEFAULT_CONSTRAINTS,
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
