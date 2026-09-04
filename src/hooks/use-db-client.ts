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
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/**
 * APN Business OS - Registry Synchronization Mesh
 * 
 * Clinical real-time listeners for Firestore collections and documents.
 * Hardened for Next.js 15 and Google Cloud Workstation environments.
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

  useEffect(() => {
    // 1. Logic Node: Termination Guard
    if (!db || !enabled) {
      if (!enabled) setLoading(false);
      return;
    }
    
    let isMounted = true;
    const currentListenerId = Math.random().toString(36).substring(7);

    // 2. Synthesize Query Parameters
    // We append the standard APN order by unless custom ordering is detected
    // Check if isDeleted is already in constraints to avoid duplicate filter errors
    const hasIsDeleted = constraints.some(c => JSON.stringify(c).includes('isDeleted'));
    
    const queryConstraints = [...constraints];
    if (!hasIsDeleted) {
      queryConstraints.unshift(where('isDeleted', '==', false));
    }

    // Only append default order by if no explicit order by exists in constraints
    const hasOrderBy = constraints.some(c => JSON.stringify(c).includes('orderBy'));
    if (!hasOrderBy) {
      queryConstraints.push(orderBy('createdAt', 'desc'));
    }
    
    queryConstraints.push(firestoreLimit(dataLimit));

    let currentQuery;
    try {
      currentQuery = query(collection(db, collectionName), ...queryConstraints);
    } catch (err) {
      console.error(`[QUERY MESH] Constraint Error (${collectionName}):`, err);
      if (isMounted) {
        setError(err as Error);
        setLoading(false);
      }
      return;
    }

    // 3. Query Equality Handshake (Prevent redundant listener initialization)
    if (lastQueryRef.current && queryEqual(currentQuery, lastQueryRef.current)) {
      return;
    }

    // 4. Clinical Teardown of Previous Node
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
            errorEmitter.emit(permissionError);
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
  }, [collectionName, JSON.stringify(constraints), dataLimit, enabled]);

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
      async (err) => {
        if (!isMounted) return;
        
        if (err.code === 'permission-denied') {
          const permissionError = new FirestorePermissionError({
            path: `${collectionName}/${docId}`,
            operation: 'get',
          });
          errorEmitter.emit(permissionError);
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
    } catch (err: any) {
      if (err.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({
          path: collectionName,
          operation: 'list',
        });
        errorEmitter.emit(permissionError);
      }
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
