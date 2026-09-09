import 'server-only';
import { adminDb } from '@/core/firebase/admin';
import { generateAPNId, APN_ID_TYPE } from '@/lib/id-generator';
import * as admin from 'firebase-admin';

/**
 * APN Business OS - Privileged Data Repository
 * 
 * Provides high-fidelity, server-only data access with built-in 
 * HRID generation, soft-delete, and timestamp synchronization.
 */
export abstract class BaseRepository<T extends { id: string; displayId: string }> {
  protected collectionName: string;
  protected idType: APN_ID_TYPE;

  constructor(collectionName: string, idType: APN_ID_TYPE) {
    this.collectionName = collectionName;
    this.idType = idType;
  }

  protected get collection() {
    if (!adminDb) throw new Error('Registry gateway offline.');
    return adminDb.collection(this.collectionName);
  }

  /**
   * Generates a new unique document with HRID.
   */
  async create(data: Omit<T, 'id' | 'displayId' | 'createdAt' | 'updatedAt'>, customId?: string): Promise<string> {
    try {
      const docRef = customId ? this.collection.doc(customId) : this.collection.doc();
      const id = docRef.id;
      
      // In production, the serial would come from a distributed counter
      const serial = Math.floor(Math.random() * 1000000);
      const displayId = generateAPNId(this.idType, serial);

      const timestamp = admin.firestore.FieldValue.serverTimestamp();

      await docRef.set({
        ...data,
        id,
        displayId,
        createdAt: timestamp,
        updatedAt: timestamp,
        isDeleted: false,
      });

      return id;
    } catch (error) {
      console.error(`[REPO] Create Failure (${this.collectionName}):`, error);
      throw new Error(`Failed to create entity in ${this.collectionName}`);
    }
  }

  /**
   * Updates an existing document with automatic updatedAt refresh.
   */
  async update(id: string, data: Partial<T>): Promise<void> {
    try {
      const timestamp = admin.firestore.FieldValue.serverTimestamp();
      await this.collection.doc(id).update({
        ...data,
        updatedAt: timestamp,
      });
    } catch (error) {
      console.error(`[REPO] Update Failure (${this.collectionName}, ID: ${id}):`, error);
      throw new Error(`Failed to update entity ${id}`);
    }
  }

  /**
   * Performs a clinical soft-delete.
   */
  async softDelete(id: string): Promise<void> {
    try {
      const timestamp = admin.firestore.FieldValue.serverTimestamp();
      await this.collection.doc(id).update({
        isDeleted: true,
        deletedAt: timestamp,
        updatedAt: timestamp,
      });
    } catch (error) {
      console.error(`[REPO] Soft Delete Failure (${this.collectionName}, ID: ${id}):`, error);
      throw new Error(`Failed to delete entity ${id}`);
    }
  }

  /**
   * Retrieves a single entity by its internal ID.
   */
  async getById(id: string): Promise<T | null> {
    if (!adminDb) return null;
    const doc = await this.collection.doc(id).get();
    if (!doc.exists) return null;
    const data = doc.data() as T;
    return (data as any).isDeleted ? null : data;
  }

  /**
   * Lists entities with built-in soft-delete filtering and pagination.
   */
  async list(limit: number = 20, lastVisible?: any): Promise<{ items: T[]; lastVisible: any }> {
    if (!adminDb) return { items: [], lastVisible: null };
    let query = this.collection
      .where('isDeleted', '==', false)
      .orderBy('createdAt', 'desc')
      .limit(limit);

    if (lastVisible) {
      query = query.startAfter(lastVisible);
    }

    const snapshot = await query.get();
    const items = snapshot.docs.map(doc => doc.data() as T);
    
    return {
      items,
      lastVisible: snapshot.docs[snapshot.docs.length - 1] || null,
    };
  }
}
