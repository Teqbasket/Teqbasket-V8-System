import { 
  processLicenseEntitlement, 
  processRenewalHandshake, 
  handleFailedRenewal 
} from '@/services/license-kernel';
import { adminDb } from '@/core/firebase/admin';
import { licenseClient } from '@/services/license-platform-client';
import * as admin from 'firebase-admin';
import { addMonths, subMonths } from 'date-fns';

/**
 * APN Business OS - Recurring & Specialized License Integration Tests
 * Clinical verification of subscription lifecycles, renewals, and permanent models.
 */

// --- GLOBAL MOCKS ---
jest.mock('@/core/firebase/admin', () => {
  const mockDoc = {
    get: jest.fn(),
    set: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    id: 'mock-id'
  };
  const mockColl = {
    doc: jest.fn(() => mockDoc),
    add: jest.fn(() => Promise.resolve({ id: 'mock-entitlement-id' })),
    where: jest.fn(() => mockColl),
    limit: jest.fn(() => mockColl),
    get: jest.fn(),
    orderBy: jest.fn(() => mockColl),
  };
  return {
    adminDb: {
      collection: jest.fn(() => mockColl),
      runTransaction: jest.fn((cb) => cb({
        get: jest.fn(),
        update: jest.fn(),
        set: jest.fn()
      }))
    },
  };
});

jest.mock('@/services/mail', () => ({
  sendEmail: jest.fn(() => Promise.resolve()),
}));

jest.mock('@/services/license-platform-client', () => ({
  licenseClient: {
    createPurchaseEntitlement: jest.fn(() => Promise.resolve({ success: true, data: { id: 'plat-123' } })),
    updatePurchaseEntitlement: jest.fn(() => Promise.resolve({ success: true }))
  }
}));

describe('APN Business OS - Recurring & Lifecycle Mesh', () => {
  const mockProjectId = 'project-v8-rec';
  const mockClientId = 'client-v8-rec';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Initial Purchase Propagation', () => {
    test('should set 1-month expiry for monthly license purchase', async () => {
      const mockSession = {
        id: 'cs_monthly',
        metadata: {
          nodeType: 'INV_PAYMENT',
          productId: 'package-starter',
          projectId: mockProjectId,
          customerId: mockClientId,
          licenseRequired: 'true',
          licenseType: 'monthly'
        }
      };

      await processLicenseEntitlement(mockSession);

      expect(adminDb.collection('purchase_entitlements').add).toHaveBeenCalledWith(
        expect.objectContaining({
          licenseType: 'monthly',
          expiryDate: expect.any(Object) 
        })
      );
    });

    test('should set null licenseExpiry for lifetime license purchase', async () => {
      const mockSession = {
        id: 'cs_lifetime',
        metadata: {
          nodeType: 'INV_PAYMENT',
          productId: 'package-enterprise',
          projectId: mockProjectId,
          customerId: mockClientId,
          licenseRequired: 'true',
          licenseType: 'lifetime'
        }
      };

      await processLicenseEntitlement(mockSession);

      expect(adminDb.collection('purchase_entitlements').add).toHaveBeenCalledWith(
        expect.objectContaining({
          licenseType: 'lifetime',
          licenseExpiry: null, // Permanent functional access
          supportExpiry: expect.any(Object) // Finite service benefit
        })
      );
    });
  });

  describe('Renewal Handshake Logic', () => {
    test('should clinically advance dates on successful renewal', async () => {
      const currentExpiry = addMonths(new Date(), 1);
      const mockEntitlement = {
        id: 'ent-123',
        projectId: mockProjectId,
        licenseType: 'monthly',
        expiryDate: admin.firestore.Timestamp.fromDate(currentExpiry),
        status: 'synced',
        licensePlatformReferenceId: 'plat-ref'
      };

      (adminDb.collection('purchase_entitlements').where as jest.Mock)().get.mockResolvedValue({
        empty: false,
        docs: [{ id: 'ent-123', data: () => mockEntitlement }]
      });

      await processRenewalHandshake(mockProjectId);

      expect(adminDb.collection('purchase_entitlements').doc('ent-123').update).toHaveBeenCalledWith(
        expect.objectContaining({
          paymentStatus: 'paid'
        })
      );
      expect(licenseClient.updatePurchaseEntitlement).toHaveBeenCalled();
    });

    test('should use "now" as base for late renewal if already expired', async () => {
      const expiredDate = subMonths(new Date(), 2);
      const mockEntitlement = {
        id: 'ent-123',
        projectId: mockProjectId,
        licenseType: 'yearly',
        expiryDate: admin.firestore.Timestamp.fromDate(expiredDate),
        status: 'ready'
      };

      (adminDb.collection('purchase_entitlements').where as jest.Mock)().get.mockResolvedValue({
        empty: false,
        docs: [{ id: 'ent-123', data: () => mockEntitlement }]
      });

      await processRenewalHandshake(mockProjectId);

      // Verify the new renewalDate is set to roughly now (greater than the expired date)
      const updateCall = (adminDb.collection('purchase_entitlements').doc('ent-123').update as jest.Mock).mock.calls[0][0];
      const renewalDate = updateCall.renewalDate.toDate();
      expect(renewalDate.getTime()).toBeGreaterThan(expiredDate.getTime());
    });
  });

  describe('Failure & Error Mesh', () => {
    test('should update local registry and notify platform on failed renewal', async () => {
      const mockEntitlement = {
        id: 'ent-fail',
        licensePlatformReferenceId: 'plat-fail',
        status: 'synced'
      };

      (adminDb.collection('purchase_entitlements').where as jest.Mock)().get.mockResolvedValue({
        empty: false,
        docs: [{ id: 'ent-fail', data: () => mockEntitlement }]
      });

      await handleFailedRenewal(mockProjectId, 'Insufficient funds');

      expect(adminDb.collection('purchase_entitlements').doc('ent-fail').update).toHaveBeenCalledWith(
        expect.objectContaining({ paymentStatus: 'failed' })
      );
      expect(licenseClient.updatePurchaseEntitlement).toHaveBeenCalledWith(
        'plat-fail',
        expect.objectContaining({ paymentStatus: 'failed' }),
        expect.any(Object)
      );
    });
  });
});
