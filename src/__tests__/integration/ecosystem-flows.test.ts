
import { promoteClientToActive } from '@/app/actions/client-management';
import { activateProjectNode, completeProjectNode } from '@/app/actions/project-management';
import { createTaskNode } from '@/app/actions/task-management';
import { createInvoiceNode, finalizeInvoicePayment } from '@/app/actions/finance';
import { synchronizeDeadlineMesh } from '@/app/actions/deadline-kernel';
import { inviteTeamMember } from '@/app/actions/user-management';
import { adminDb } from '@/core/firebase/admin';
import * as mailService from '@/services/mail';
import * as stripeService from '@/services/billing';

/**
 * APN Ecosystem Integration Tests
 * Clinical verification of state propagation across high-fidelity business nodes.
 */

// --- GLOBAL MOCKS ---
jest.mock('@/core/firebase/admin', () => {
  const mockDoc = {
    get: jest.fn(),
    set: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    collection: jest.fn(),
  };
  const mockColl = {
    doc: jest.fn(() => mockDoc),
    add: jest.fn(() => Promise.resolve({ id: 'mock-id' })),
    where: jest.fn(() => mockColl),
    limit: jest.fn(() => mockColl),
    get: jest.fn(),
    orderBy: jest.fn(() => mockColl),
  };
  return {
    adminDb: {
      collection: jest.fn(() => mockColl),
      batch: jest.fn(() => ({
        update: jest.fn(),
        set: jest.fn(),
        commit: jest.fn(() => Promise.resolve()),
      })),
    },
  };
});

jest.mock('@/services/mail', () => ({
  sendEmail: jest.fn(() => Promise.resolve()),
}));

jest.mock('@/core/security/server-permissions', () => ({
  verifyPermission: jest.fn(() => Promise.resolve(true)),
}));

jest.mock('@/core/security/server-auth', () => ({
  getVerifiedUid: jest.fn(() => Promise.resolve('admin-123')),
}));

describe('APN Business OS - Integration Mesh', () => {
  const mockAdminUid = 'admin-123';
  const mockClientId = 'client-456';
  const mockProjectId = 'project-789';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('HR Operations (Personnel Invitation)', () => {
    test('should clinically initialize team member and dispatch handshake', async () => {
      const inviteData = { 
        email: 'agent@apn.com', 
        name: 'Agent Zero', 
        designation: 'Field Officer', 
        roles: ['CORE_TEAM'] 
      };

      const result = await inviteTeamMember(mockAdminUid, inviteData);

      expect(result.success).toBe(true);
      expect(adminDb.collection('invitations').doc).toHaveBeenCalled();
      expect(mailService.sendEmail).toHaveBeenCalledWith(
        'agent@apn.com',
        expect.stringContaining('Identity Handshake'),
        expect.any(String),
        expect.stringContaining('Field Officer')
      );
    });
  });

  describe('Identity Propagation (Client Activation)', () => {
    test('should clinically promote client and dispatch invitation node', async () => {
      const mockClientData = { email: 'client@entity.com', company: 'Solis Energy', status: 'PLANNED' };
      
      (adminDb.collection('clients').doc as jest.Mock)().get.mockResolvedValue({
        exists: true,
        data: () => mockClientData
      });

      const result = await promoteClientToActive(mockClientId, mockAdminUid);

      expect(result.success).toBe(true);
      expect(adminDb.collection('invitations').doc).toHaveBeenCalled();
      expect(mailService.sendEmail).toHaveBeenCalledWith(
        mockClientData.email,
        expect.stringContaining('Portal Activation'),
        expect.any(String)
      );
    });
  });

  describe('Production Pulse (Project Activation)', () => {
    test('should activate project and notify identity nodes', async () => {
      (adminDb.collection('projects').doc as jest.Mock)().get.mockResolvedValue({
        exists: true,
        data: () => ({ title: 'V8 Kernel', displayId: 'APN-PRJ-01', team: ['user-1'], clientId: mockClientId })
      });

      const result = await activateProjectNode(mockProjectId);

      expect(result.success).toBe(true);
      expect(adminDb.collection('projects').doc(mockProjectId).update).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'ACTIVE' })
      );
      // Verify notification mesh triggered (audit logs)
      expect(adminDb.collection('auditLogs').add).toHaveBeenCalled();
    });
  });

  describe('Mission Coordination (Task Assignment)', () => {
    test('should stabilize task and propagate alerts to assignees', async () => {
      const taskData = { 
        title: 'DB Hardening', 
        priority: 'CRITICAL', 
        assignees: ['user-1'], 
        projectId: mockProjectId 
      };

      const result = await createTaskNode(taskData);

      expect(result.success).toBe(true);
      expect(adminDb.collection('tasks').add).toHaveBeenCalled();
      // Ensure alert propagation for CRITICAL priority
      expect(adminDb.collection('notifications').add).toHaveBeenCalledWith(
        expect.objectContaining({ severity: 'critical' })
      );
    });
  });

  describe('Capital Mesh (Finance & Settlement)', () => {
    test('should generate invoice with correct capital totals', async () => {
      const invoiceData = { amount: 1000, taxRate: 13, clientId: mockClientId };
      const result = await createInvoiceNode(invoiceData);

      expect(result.success).toBe(true);
      expect(adminDb.collection('invoices').add).toHaveBeenCalledWith(
        expect.objectContaining({ total: 1130, balance: 1130 })
      );
    });

    test('should settle invoice and record income node upon payment', async () => {
      const mockInvoice = { total: 1130, displayId: 'APN-INV-01', clientId: mockClientId, amount: 1000, tax: 130 };
      (adminDb.collection('invoices').doc as jest.Mock)().get.mockResolvedValue({
        exists: true,
        data: () => mockInvoice
      });

      const result = await finalizeInvoicePayment('inv-1', 'sess-1', 'pi-1');

      expect(result.success).toBe(true);
      expect(adminDb.collection('invoices').doc('inv-1').update).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'PAID', balance: 0 })
      );
      expect(adminDb.collection('income').add).toHaveBeenCalled();
    });
  });

  describe('Automation Intelligence (Completion)', () => {
    test('should stabilize mission and trigger completion dispatches', async () => {
      (adminDb.collection('projects').doc as jest.Mock)().get.mockResolvedValue({
        exists: true,
        data: () => ({ title: 'Web Hub', clientId: mockClientId })
      });

      const result = await completeProjectNode(mockProjectId, 'https://live.node');

      expect(result.success).toBe(true);
      expect(adminDb.collection('projects').doc(mockProjectId).update).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'COMPLETED', progress: 100 })
      );
    });
  });

  describe('Temporal Intelligence (Renewal Alerts)', () => {
    test('should identify approached termini and dispatch renewal dispatches', async () => {
      const expiry = new Date();
      expiry.setDate(expiry.getDate() + 7); // 7 days until terminus

      (adminDb.collection('projects').get as jest.Mock).mockResolvedValue({
        docs: [], empty: true
      });
      (adminDb.collection('domains').where as jest.Mock)().get.mockResolvedValue({
        empty: false,
        docs: [{ 
          id: 'dom-1', 
          data: () => ({ domain: 'apn.com', expiryDate: { toDate: () => expiry }, displayId: 'DOM-01' })
        }]
      });
      // Mock alert check
      (adminDb.collection('deadlineAlerts').doc as jest.Mock)().get.mockResolvedValue({ exists: false });
      (adminDb.collection('users').where as jest.Mock)().get.mockResolvedValue({ docs: [] });

      const result = await synchronizeDeadlineMesh(mockAdminUid);

      expect(result.success).toBe(true);
      expect(adminDb.collection('deadlineAlerts').doc).toHaveBeenCalled();
    });
  });
});
