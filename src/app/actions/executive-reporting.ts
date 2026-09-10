'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { 
  startOfMonth, 
  endOfMonth, 
  subMonths, 
  format as formatDate, 
  isBefore, 
  startOfDay, 
  differenceInDays 
} from 'date-fns';
import * as admin from 'firebase-admin';
import type { ExecutiveSynthesis, ExecutiveSynthesisMetric, ExecutiveInsight } from '@/types/domain';

/**
 * APN Executive Synthesis Kernel
 * Orchestrates clinical monthly reporting deltas across all ecosystem registries.
 */

export async function getExecutiveSynthesis(adminUid: string): Promise<{ success: boolean; data?: ExecutiveSynthesis; error?: string }> {
  try {
    if (!adminDb) {
      console.warn('[REPORT KERNEL] Database offline. Using clinical empty state.');
      return { success: true, error: 'Database node offline.' };
    }

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.REPORTS_READ);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for intelligence synthesis.');

    const now = new Date();
    const currentStart = startOfMonth(now);
    const currentEnd = endOfMonth(now);
    const prevStart = startOfMonth(subMonths(now, 1));
    const prevEnd = endOfMonth(subMonths(now, 1));

    // 1. Unified Registry Query Mesh
    const [
      currIncome, prevIncome,
      currExpense, prevExpense,
      currInvoices, prevInvoices,
      currProjects, prevProjects,
      currTasks, prevTasks,
      currTime, prevTime,
      currClients, prevClients,
      allDomains,
      incidents
    ] = await Promise.all([
      queryMonthly('income', 'createdAt', currentStart, currentEnd),
      queryMonthly('income', 'createdAt', prevStart, prevEnd),
      queryMonthly('expenses', 'createdAt', currentStart, currentEnd),
      queryMonthly('expenses', 'createdAt', prevStart, prevEnd),
      queryMonthly('invoices', 'createdAt', currentStart, currentEnd),
      queryMonthly('invoices', 'createdAt', prevStart, prevEnd),
      queryMonthly('projects', 'startDate', currentStart, currentEnd),
      queryMonthly('projects', 'startDate', prevStart, prevEnd),
      queryMonthly('tasks', 'createdAt', currentStart, currentEnd),
      queryMonthly('tasks', 'createdAt', prevStart, prevEnd),
      queryMonthly('timeEntries', 'createdAt', currentStart, currentEnd),
      queryMonthly('timeEntries', 'createdAt', prevStart, prevEnd),
      queryMonthly('clients', 'createdAt', currentStart, currentEnd),
      queryMonthly('clients', 'createdAt', prevStart, prevEnd),
      adminDb.collection('domains').where('isDeleted', '==', false).limit(500).get().catch(() => ({ docs: [], size: 0 })),
      adminDb.collection('auditLogs').where('action', '==', 'INFRASTRUCTURE_NODE_DOWN').where('createdAt', '>=', currentStart).limit(100).get().catch(() => ({ docs: [], size: 0 }))
    ]);

    // 2. Metric Calculation Kernel
    const calcMetric = (curr: number, prev: number): ExecutiveSynthesisMetric => ({
      current: curr,
      previous: prev,
      trend: prev > 0 ? ((curr - prev) / prev) * 100 : (curr > 0 ? 100 : 0)
    });

    const currRev = sumSnapshot(currIncome, 'amount') + sumSnapshot(currIncome, 'taxAmount');
    const prevRev = sumSnapshot(prevIncome, 'amount') + sumSnapshot(prevIncome, 'taxAmount');

    const currExp = sumSnapshot(currExpense, 'amount') + sumSnapshot(currExpense, 'taxAmount');
    const prevExp = sumSnapshot(prevExpense, 'amount') + sumSnapshot(prevExpense, 'taxAmount');

    const currHours = sumSnapshot(currTime, 'totalSeconds') / 3600;
    const prevHours = sumSnapshot(prevTime, 'totalSeconds') / 3600;

    const currInvoiced = sumSnapshot(currInvoices, 'total');
    const prevInvoiced = sumSnapshot(prevInvoices, 'total');

    const currOutstanding = sumSnapshot(currInvoices.docs?.filter((d: any) => d.data().status !== 'PAID'), 'balance');
    const prevOutstanding = sumSnapshot(prevInvoices.docs?.filter((d: any) => d.data().status !== 'PAID'), 'balance');

    // 3. Operational Integrity Pulse
    const overdueProjectsCount = (await adminDb.collection('projects')
      .where('status', 'not-in', ['COMPLETED', 'PUBLISHED', 'ARCHIVED'])
      .limit(500)
      .get().catch(() => ({ docs: [] }))).docs.filter((d: any) => d.data().targetDate && isBefore(d.data().targetDate.toDate(), startOfDay(now))).length;

    const prevOverdueCount = (await adminDb.collection('projects')
      .where('status', 'not-in', ['COMPLETED', 'PUBLISHED', 'ARCHIVED'])
      .limit(500)
      .get().catch(() => ({ docs: [] }))).docs.filter((d: any) => d.data().targetDate && isBefore(d.data().targetDate.toDate(), startOfDay(subMonths(now, 1)))).length;

    const renewalRisksCount = allDomains.docs.filter((d: any) => {
      const expiry = d.data().expiryDate?.toDate();
      return expiry && differenceInDays(expiry, now) <= 30 && differenceInDays(expiry, now) >= 0;
    }).length;

    const insights: ExecutiveInsight[] = [];

    if (currRev !== prevRev) {
      const trend = ((currRev - prevRev) / Math.max(prevRev, 1)) * 100;
      insights.push({
        label: 'Capital Velocity',
        statement: `Revenue ${trend >= 0 ? 'increased' : 'decreased'} by ${Math.abs(trend).toFixed(1)}% ($${currRev.toLocaleString()} vs $${prevRev.toLocaleString()} prev).`,
        severity: trend >= 0 ? 'success' : 'warning',
        category: 'CAPITAL'
      });
    }

    const synthesis: ExecutiveSynthesis = {
      period: formatDate(now, 'MMMM yyyy'),
      capital: {
        revenue: calcMetric(currRev, prevRev),
        expenses: calcMetric(currExp, prevExp),
        profit: calcMetric(currRev - currExp, prevRev - prevExp),
        tax: calcMetric(sumSnapshot(currIncome, 'taxAmount'), sumSnapshot(prevIncome, 'taxAmount')),
        paidInvoices: calcMetric(sumSnapshot(currInvoices.docs?.filter((d: any) => d.data().status === 'PAID'), 'total'), sumSnapshot(prevInvoices.docs?.filter((d: any) => d.data().status === 'PAID'), 'total')),
        outstandingReceivables: calcMetric(currOutstanding, prevOutstanding)
      },
      growth: {
        newClients: currClients.size || 0,
        inactiveClients: (await adminDb.collection('clients').where('status', '==', 'INACTIVE').where('updatedAt', '>=', currentStart).limit(500).get().catch(() => ({ size: 0 }))).size,
        delta: (currClients.size || 0) - (prevClients.size || 0)
      },
      production: {
        started: currProjects.size || 0,
        completed: (await adminDb.collection('projects').where('status', '==', 'COMPLETED').where('actualCompletionDate', '>=', currentStart).limit(500).get().catch(() => ({ size: 0 }))).size,
        overdue: overdueProjectsCount
      },
      operations: {
        totalHours: calcMetric(currHours, prevHours),
        taskCompletionRate: calcMetric(
          (currTasks.size || 0) > 0 ? (currTasks.docs.filter((d: any) => d.data().status === 'DONE').length / currTasks.size) * 100 : 0,
          (prevTasks.size || 0) > 0 ? (prevTasks.docs.filter((d: any) => d.data().status === 'DONE').length / prevTasks.size) * 100 : 0
        )
      },
      risks: {
        renewalRisks: renewalRisksCount,
        websiteIncidents: incidents.size || 0
      },
      insights
    };

    return { success: true, data: synthesis };

  } catch (error: any) {
    console.error('[REPORT KERNEL] Synthesis Failure:', error);
    return { success: false, error: error.message };
  }
}

export async function dispatchExecutiveMonthlyBrief(adminUid: string) {
  try {
    if (!adminDb) throw new Error('Database offline.');

    const result = await getExecutiveSynthesis(adminUid);
    if (!result.success || !result.data) throw new Error('Synthesis failed');

    const synthesis = result.data;
    const ownersSnap = await adminDb.collection('users')
      .where('roles', 'array-contains-any', ['OWNER', 'SUPER_ADMIN'])
      .limit(50)
      .get();

    if (ownersSnap.empty) return { success: false, error: 'No active owners resolved in registry.' };

    const briefPayload = {
      period: synthesis.period,
      revenue: synthesis.capital.revenue.current.toLocaleString(),
      profit: synthesis.capital.profit.current.toLocaleString(),
      projectsStarted: synthesis.production.started,
      resource: 'reports',
      resourceId: 'executive-brief',
      severity: 'info'
    };

    const { dispatchNotification } = await import('@/services/notifications/kernel');
    for (const doc of ownersSnap.docs) {
      await dispatchNotification('EXECUTIVE_MONTHLY_REPORT', doc.id, briefPayload);
    }

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

async function queryMonthly(collection: string, dateField: string, start: Date, end: Date) {
  if (!adminDb) return { docs: [], size: 0 };
  return adminDb.collection(collection)
    .where('isDeleted', '==', false)
    .where(dateField, '>=', start)
    .where(dateField, '<=', end)
    .limit(1000)
    .get()
    .catch(() => ({ docs: [], size: 0 }));
}

function sumSnapshot(snapshot: any, field: string): number {
  if (!snapshot) return 0;
  const docs = Array.isArray(snapshot) ? snapshot : (snapshot.docs || []);
  return docs.reduce((acc: number, doc: any) => acc + (doc.data()?.[field] || 0), 0);
}
