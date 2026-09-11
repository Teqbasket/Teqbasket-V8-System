
import { processLicenseEntitlement } from '@/services/license-kernel';
import { adminDb } from '@/core/firebase/admin';
import * as mailService from '@/services/mail';
import { licenseClient } from '@/services/license-platform-client';
import * as admin from 'firebase-admin';

/**
 * APN Business OS - License Purchase Integration Tests
 * Clinical verification of the online purchase -> sync -> communication flow.
 */

// --- GLOBAL MOCKS ---
jest.mock('@/core/firebase/admin', () => {
  const mockDoc = {
    get: jest.fn(),
    set: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    id: 'mock-entitlement-id'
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
        get: jest.fn(() => Promise.resolve({ exists: true, data: () => ({}) })),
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
    createPurchaseEntitlement: jest.fn(() => Promise.resolve({ 
      success: true, 
      data: { id: 'platform-ref-123' } 
    })),
    updatePurchaseEntitlement: jest.fn(() => Promise.resolve({ success: true }))
  }
}));

describe('APN Business OS - Online Purchase Flow', () => {
  const mockClientId = 'client-lawyer-001';
  const mockProjectId = 'project-lawyer-001';
  
  const mockStripeSession = {
    id: 'cs_test_123',
    customer: 'cus_test_abc',
    customer_email: 'lawyer@firm.com',
    amount_total: 150000, // $1,500.00
    currency: 'usd',
    metadata: {
      nodeType: 'INV_PAYMENT',
      invoiceId: 'inv-412',
      productId: 'package-pro', // Using Professional Mesh as surrogate for Lawyer System
      projectId: mockProjectId,
      customerId: mockClientId,
      licenseRequired: 'true',
      plan: 'PRO',
      licenseType: 'yearly'
    }
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should clinically process purchase and synchronize with License Platform', async () => {
    // 1. Initial State: Mocking project status as COMPLETED to trigger immediate 'ready' state
    const mockProjectData = { 
      id: mockProjectId, 
      status: 'COMPLETED', 
      title: 'Lawyer System V8',
      clientId: mockClientId 
    };
    
    (adminDb.collection('projects').doc as jest.Mock)().get.mockResolvedValue({
      exists: true,
      data: () => mockProjectData
    });

    // 2. Execution Phase: Process the Stripe Webhook result
    await processLicenseEntitlement(mockStripeSession);

    // 3. Verification: Registry Stabilization
    // Check if entitlement was added to Firestore
    expect(adminDb.collection).toHaveBeenCalledWith('purchase_entitlements');
    
    // 4. Verification: Platform Handshake
    // Check if the License Platform was called with the constricted payload
    expect(licenseClient.createPurchaseEntitlement).toHaveBeenCalledWith(
      expect.objectContaining({
        customerEmail: 'lawyer@firm.com',
        productId: 'package-pro',
        licenseType: 'yearly'
      }),
      expect.any(Object)
    );

    // 5. Verification: Reference Storage
    // Check if the platform reference ID was saved back to our registry
    expect(adminDb.collection('purchase_entitlements').doc('').update).toHaveBeenCalledWith(
      expect.objectContaining({
        licensePlatformReferenceId: 'platform-ref-123',
        status: 'synced'
      })
    );
  });

  test('should enforce idempotency and block duplicate dispatches', async () => {
    // 1. Mock state: Entitlement already exists in "sending" or "synced" status
    const mockExistingEntitlement = {
      id: 'existing-id',
      syncStatus: 'sending',
      status: 'ready'
    };

    (adminDb.collection('purchase_entitlements').where as jest.Mock)().get.mockResolvedValue({
      empty: false,
      docs: [{ id: 'existing-id', data: () => mockExistingEntitlement }]
    });

    // 2. Execution: Attempt to process the same session again
    await processLicenseEntitlement(mockStripeSession);

    // 3. Verification: Handshake Interception
    // The create call should not happen again because the status is 'sending'
    expect(licenseClient.createPurchaseEntitlement).not.toHaveBeenCalled();
  });
});
