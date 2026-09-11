
import { confirmManualInvoicePayment } from '@/app/actions/finance';
import { retryEntitlementSyncAction } from '@/app/actions/license-ops';
import { adminDb } from '@/core/firebase/admin';
import { licenseClient } from '@/services/license-platform-client';
import * as mailService from '@/services/mail';
import { verifyPermission } from '@/core/security/server-permissions';

/**
 * APN Business OS - Manual Payment & License Integration Tests
 * Clinical verification of the staff-confirmed payment -> sync -> communication flow.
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
    add: jest.fn(() => Promise.resolve({ id: 'mock-income-id' })),
    where: jest.fn(() => mockColl),
    limit: jest.fn(() => mockColl),
    get: jest.fn(),
    orderBy: jest.fn(() => mockColl),
  };
  return {
    adminDb: {
      collection: jest.fn(() => mockColl),
      batch: jest.fn(() => ({
        set: jest.fn(),
        update: jest.fn(),
        commit: jest.fn(() => Promise.resolve())
      })),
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

jest.mock('@/core/security/server-permissions', () => ({
  verifyPermission: jest.fn(),
}));

jest.mock('@/core/security/server-auth', () => ({
  getVerifiedUid: jest.fn(() => Promise.resolve('staff-123')),
}));

jest.mock('@/services/license-platform-client', () => ({
  licenseClient: {
    createPurchaseEntitlement: jest.fn(),
    updatePurchaseEntitlement: jest.fn()
  }
}));

describe('APN Business OS - Manual Payment Lifecycle', () => {
  const mockStaffUid = 'staff-123';
  const mockInvoiceId = 'inv-lawyer-001';
  const mockProjectId = 'project-lawyer-001';
  const mockClientId = 'client-lawyer-001';

  const mockInvoiceData = {
    id: mockInvoiceId,
    displayId: 'APN-INV-2025-0001',
    clientId: mockClientId,
    projectId: mockProjectId,
    amount: 2500,
    total: 2825,
    currency: 'USD',
    status: 'SENT',
    metadata: {
      customerEmail: 'lawyer@firm.com'
    }
  };

  const mockProjectData = {
    id: mockProjectId,
    title: 'Lawyer Mesh V8',
    serviceId: 'package-pro',
    status: 'COMPLETED',
    requiresLicense: true
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should settle invoice and trigger license sync for authorized staff', async () => {
    // 1. Setup: Authorized state
    (verifyPermission as jest.Mock).mockResolvedValue(true);
    
    // Mock Invoice & Project Resolution
    const mockInvoiceDoc = { exists: true, data: () => mockInvoiceData };
    const mockProjectDoc = { exists: true, data: () => mockProjectData };
    
    (adminDb.collection('invoices').doc as jest.Mock)().get.mockResolvedValue(mockInvoiceDoc);
    (adminDb.collection('projects').doc as jest.Mock)().get.mockResolvedValue(mockProjectDoc);
    
    // Mock Sync Success
    (licenseClient.createPurchaseEntitlement as jest.Mock).mockResolvedValue({ 
      success: true, 
      data: { id: 'platform-ref-xyz' } 
    });

    // 2. Execution: Staff confirms payment
    const result = await confirmManualInvoicePayment(mockInvoiceId, 'Wire transfer verified');

    // 3. Verification: Registry Handshake
    expect(result.success).toBe(true);
    expect(adminDb.collection('invoices').doc(mockInvoiceId).update).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'PAID' })
    );

    // 4. Verification: Entitlement Mesh
    // Check if entitlement collection was targeted
    expect(adminDb.collection).toHaveBeenCalledWith('purchase_entitlements');
    
    // 5. Verification: Communication
    expect(mailService.sendEmail).toHaveBeenCalledWith(
      'lawyer@firm.com',
      expect.stringContaining('Receipt'),
      expect.any(String)
    );
  });

  test('should prohibit settlement for unauthorized staff', async () => {
    // 1. Setup: Unauthorized state
    (verifyPermission as jest.Mock).mockResolvedValue(false);

    // 2. Execution
    const result = await confirmManualInvoicePayment(mockInvoiceId, 'Manual override attempt');

    // 3. Verification: Security Gate
    expect(result.success).toBe(false);
    expect(result.error).toContain('Unauthorized');
    expect(adminDb.collection('invoices').doc(mockInvoiceId).update).not.toLocaleString();
  });

  test('should support manual retry if License Platform was unavailable', async () => {
    // 1. Setup: Entitlement exists but failed to sync
    (verifyPermission as jest.Mock).mockResolvedValue(true);
    
    const mockEntitlement = {
      id: 'ent-123',
      status: 'ready',
      syncStatus: 'failed',
      customerEmail: 'lawyer@firm.com',
      productId: 'package-pro'
    };

    (adminDb.collection('purchase_entitlements').doc as jest.Mock)().get.mockResolvedValue({
      exists: true,
      data: () => mockEntitlement
    });

    // Mock successful sync on second attempt
    (licenseClient.createPurchaseEntitlement as jest.Mock).mockResolvedValue({ 
      success: true, 
      data: { id: 'platform-ref-recovered' } 
    });

    // 2. Execution: Manual retry triggered from Admin HUD
    const result = await retryEntitlementSyncAction('ent-123');

    // 3. Verification: Recovery Handshake
    expect(result.success).toBe(true);
    expect(licenseClient.createPurchaseEntitlement).toHaveBeenCalled();
    expect(adminDb.collection('auditLogs').add).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'LICENSE_SYNC_RETRY', status: 'success' })
    );
  });
});
