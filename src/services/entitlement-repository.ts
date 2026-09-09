
import 'server-only';
import { BaseRepository } from './repository';
import type { PurchaseEntitlement, EntitlementStatus, EntitlementSyncStatus } from '@/types/domain';
import { adminDb } from '@/core/firebase/admin';
import * as admin from 'firebase-admin';
import crypto from 'crypto';

/**
 * APN Purchase Entitlement Repository
 * 
 * Orchestrates clinical server-side access to the purchase entitlements ledger.
 * Extends BaseRepository to provide standardized CRUD with HRID support.
 * Enhanced with Secure Internal Purchase Token generation.
 */
class EntitlementRepository extends BaseRepository<PurchaseEntitlement> {
  constructor() {
    super('purchase_entitlements', 'DOC');
  }

  /**
   * Overrides base create to inject a secure internal purchase token.
   */
  async create(data: Omit<PurchaseEntitlement, 'id' | 'displayId' | 'createdAt' | 'updatedAt' | 'internalReferenceToken'>, customId?: string): Promise<string> {
    // Generate a high-entropy, non-guessable internal reference token (64-char hex)
    const internalReferenceToken = crypto.randomBytes(32).toString('hex');
    
    return super.create({
      ...data,
      internalReferenceToken
    } as any, customId);
  }

  /**
   * Updates the synchronization status of an entitlement node.
   */
  async updateSyncStatus(
    id: string, 
    syncStatus: EntitlementSyncStatus, 
    metadata: { referenceId?: string; error?: string } = {}
  ): Promise<void> {
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    
    const updateData: any = {
      syncStatus,
      lastSyncAt: timestamp,
      updatedAt: timestamp
    };

    if (metadata.referenceId) {
      updateData.licensePlatformReferenceId = metadata.referenceId;
      updateData.status = 'synced' as EntitlementStatus;
    }

    if (metadata.error) {
      updateData.lastSyncError = metadata.error;
    } else {
      updateData.lastSyncError = admin.firestore.FieldValue.delete();
    }

    await this.update(id, updateData);
  }

  /**
   * Resolves a specific entitlement node by its Human Readable ID (displayId).
   */
  async getByEntitlementId(displayId: string): Promise<PurchaseEntitlement | null> {
    const snap = await this.collection
      .where('displayId', '==', displayId)
      .where('isDeleted', '==', false)
      .limit(1)
      .get();

    if (snap.empty) return null;
    return snap.docs[0].data() as PurchaseEntitlement;
  }

  /**
   * Lists entitlements for a specific customer identity.
   */
  async listByCustomer(customerId: string, limit: number = 50): Promise<PurchaseEntitlement[]> {
    const snap = await this.collection
      .where('customerId', '==', customerId)
      .where('isDeleted', '==', false)
      .orderBy('createdAt', 'desc')
      .limit(limit)
      .get();

    return snap.docs.map(doc => doc.data() as PurchaseEntitlement);
  }

  /**
   * Queries for entitlements awaiting platform synchronization.
   */
  async listPendingSync(limit: number = 50): Promise<PurchaseEntitlement[]> {
    const snap = await this.collection
      .where('syncStatus', '==', 'not_sent')
      .where('isDeleted', '==', false)
      .orderBy('createdAt', 'desc')
      .limit(limit)
      .get();

    return snap.docs.map(doc => doc.data() as PurchaseEntitlement);
  }
}

export const entitlementRepo = new EntitlementRepository();
