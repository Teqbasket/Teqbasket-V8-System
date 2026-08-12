'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { dispatchNotification } from '@/services/notifications/kernel';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { 
  startOfMonth, 
  endOfMonth, 
  subMonths, 
  format, 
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
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.REPORTS_READ);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for intelligence synthesis.');

    const now = new Date();
    const currentStart = startOfMonth(now);
    const currentEnd = endOfMonth(now);
    const prevStart = startOfMonth(subMonths(now, 1));
    const prevEnd = endOfMonth(subMonths(now, 1));

    // 1. Unified Registry Query Mesh with Safety Limits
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
      adminDb.collection('domains').where('isDeleted', '==', false).limit(500).get(),
      adminDb.collection('auditLogs').where('action', '==', 'INFRASTRUCTURE_NODE_DOWN').where('createdAt', '>=', currentStart).limit(100).get()
    ]);

    // 2. Metric Calculation Kernel
    const calcMetric = (curr: number, prev: number): ExecutiveSynthesisMetric => ({
      current: curr,
      previous: prev,
      trend: prev > 0 ? ((curr - prev) / prev) * 100 : (curr > 0 ? 100 : 0)
    });

    // FIXED: Treat income registry as source of truth for revenue (amount + taxAmount) to avoid double counting paid invoices
    const currRev = sumField(currIncome, 'amount') + sumField(currIncome, 'taxAmount');
    const prevRev = sumField(prevIncome, 'amount') + sumField(prevIncome, 'taxAmount');

    const currExp = sumField(currExpense, 'amount') + sumField(currExpense, 'taxAmount');
    const prevExp = sumField(prevExpense, 'amount') + sumField(prevExpense, 'taxAmount');

    const currHours = sumField(currTime, 'totalSeconds') / 3600;
    const prevHours = sumField(prevTime, 'totalSeconds') / 3600;

    const currInvoiced = sumField(currInvoices, 'total');
    const prevInvoiced = sumField(prevInvoices, 'total');

    const currOutstanding = sumField(currInvoices.docs.filter(d => d.data().status !== 'PAID'), 'balance');
    const prevOutstanding = sumField(prevInvoices.docs.filter(d => d.data().status !== 'PAID'), 'balance');

    // 3. Operational Integrity Pulse
    const overdueProjectsCount = (await adminDb.collection('projects')
      .where('status', 'not-in', ['COMPLETED', 'PUBLISHED', 'ARCHIVED'])
      .limit(500)
      .get()).docs.filter(d => d.data().targetDate && isBefore(d.data().targetDate.toDate(), startOfDay(now))).length;

    const prevOverdueCount = (await adminDb.collection('projects')
      .where('status', 'not-in', ['COMPLETED', 'PUBLISHED', 'ARCHIVED'])
      .limit(500)
      .get()).docs.filter(d => d.data().targetDate && isBefore(d.data().targetDate.toDate(), startOfDay(subMonths(now, 1)))).length;

    const renewalRisksCount = allDomains.docs.filter(d => {
      const expiry = d.data().expiryDate?.toDate();
      return expiry && differenceInDays(expiry, now) <= 30 && differenceInDays(expiry, now) >= 0;
    }).length;

    const insights: ExecutiveInsight[] = [];

    // Revenue Insight
    if (currRev !== prevRev) {
      const trend = ((currRev - prevRev) / Math.max(prevRev, 1)) * 100;
      insights.push({
        label: 'Capital Velocity',
        statement: `Revenue ${trend >= 0 ? 'increased' : 'decreased'} by ${Math.abs(trend).toFixed(1)}% ($${currRev.toLocaleString()} vs $${prevRev.toLocaleString()} prev).`,
        severity: trend >= 0 ? 'success' : 'warning',
        category: 'CAPITAL'
      });
    }

    // Client Insight
    const clientDelta = currClients.size - prevClients.size;
    if (clientDelta !== 0) {
      insights.push({
        label: 'Identity Propagation',
        statement: `Client registry delta is ${clientDelta > 0 ? '+' : ''}${clientDelta} units (${currClients.size} nodes active in current cycle).`,
        severity: clientDelta >= 0 ? 'success' : 'warning',
        category: 'GROWTH'
      });
    }

    // Production Insight
    const projectCompletionDelta = (currProjects.size > 0 ? (currProjects.docs.filter(d => d.data().status === 'COMPLETED').length) : 0);
    if (overdueProjectsCount > prevOverdueCount) {
      insights.push({
        label: 'Production Throughput',
        statement: `Critical adjacency alert: Overdue project nodes increased to ${overdueProjectsCount} (+${overdueProjectsCount - prevOverdueCount} from previous cycle).`,
        severity: 'critical',
        category: 'PRODUCTION'
      });
    }

    // Utilization Insight
    const utilizationTrend = prevHours > 0 ? ((currHours - prevHours) / prevHours) * 100 : (currHours > 0 ? 100 : 0);
    if (utilizationTrend !== 0) {
      insights.push({
        label: 'Team Utilization',
        statement: `Personnel load mesh shifted by ${utilizationTrend.toFixed(1)}% (${currHours.toFixed(0)}h total vs ${prevHours.toFixed(0)}h prev).`,
        severity: 'info',
        category: 'OPERATIONS'
      });
    }

    // Risk Insight
    if (renewalRisksCount > 0) {
      insights.push({
        label: 'Infrastructure Risk',
        statement: `Registry terminus alert: ${renewalRisksCount} digital asset(s) are within a 30-day expiration window.`,
        severity: 'warning',
        category: 'RISK'
      });
    }

    const synthesis: ExecutiveSynthesis = {
      period: format(now, 'MMMM yyyy'),
      capital: {
        revenue: calcMetric(currRev, prevRev),
        expenses: calcMetric(currExp, prevExp),
        profit: calcMetric(currRev - currExp, prevRev - prevExp),
        tax: calcMetric(sumField(currIncome, 'taxAmount'), sumField(prevIncome, 'taxAmount')),
        paidInvoices: calcMetric(sumField(currInvoices.docs.filter(d => d.data().status === 'PAID'), 'total'), sumField(prevInvoices.docs.filter(d => d.data().status === 'PAID'), 'total')),
        outstandingReceivables: calcMetric(currOutstanding, prevOutstanding)
      },
      growth: {
        newClients: currClients.size,
        inactiveClients: (await adminDb.collection('clients').where('status', '==', 'INACTIVE').where('updatedAt', '>=', currentStart).limit(500).get()).size,
        delta: currClients.size - (prevClients.size)
      },
      production: {
        started: currProjects.size,
        completed: (await adminDb.collection('projects').where('status', '==', 'COMPLETED').where('actualCompletionDate', '>=', currentStart).limit(500).get()).size,
        overdue: overdueProjectsCount
      },
      operations: {
        totalHours: calcMetric(currHours, prevHours),
        taskCompletionRate: calcMetric(
          currTasks.size > 0 ? (currTasks.docs.filter(d => d.data().status === 'DONE').length / currTasks.size) * 100 : 0,
          prevTasks.size > 0 ? (prevTasks.docs.filter(d => d.data().status === 'DONE').length / prevTasks.size) * 100 : 0
        )
      },
      risks: {
        renewalRisks: renewalRisksCount,
        websiteIncidents: incidents.size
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
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.REPORTS_READ);
    if (!isAuthorized) throw new Error('Unauthorized');

    const result = await getExecutiveSynthesis(adminUid);
    if (!result.success || !result.data) throw new Error('Synthesis failed');

    const synthesis = result.data;

    // 1. Resolve Ownership Registry
    const ownersSnap = await adminDb.collection('users')
      .where('roles', 'array-contains-any', ['OWNER', 'SUPER_ADMIN'])
      .limit(50)
      .get();

    if (ownersSnap.empty) return { success: false, error: 'No active owners resolved in registry.' };

    // 2. Policy-Compliant Dispatch Payload
    // Omit client names and granular transaction IDs to satisfy configured policy.
    const briefPayload = {
      period: synthesis.period,
      revenue: synthesis.capital.revenue.current.toLocaleString(),
      profit: synthesis.capital.profit.current.toLocaleString(),
      projectsStarted: synthesis.production.started,
      resource: 'reports',
      resourceId: 'executive-brief',
      severity: 'info'
    };

    // 3. Dispatch Multi-Channel Handshakes
    for (const doc of ownersSnap.docs) {
      await dispatchNotification('EXECUTIVE_MONTHLY_REPORT', doc.id, briefPayload);
    }

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-intelligence',
      action: 'EXECUTIVE_BRIEF_DISPATCH',
      resource: 'reports',
      resourceId: 'monthly-brief',
      status: 'success',
      metadata: { period: synthesis.period }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[REPORT KERNEL] Dispatch Failure:', error);
    return { success: false, error: error.message };
  }
}

async function queryMonthly(collection: string, dateField: string, start: Date, end: Date) {
  return adminDb.collection(collection)
    .where('isDeleted', '==', false)
    .where(dateField, '>=', start)
    .where(dateField, '<=', end)
    .limit(1000)
    .get();
}

function sumField(snapshot: admin.firestore.QuerySnapshot | admin.firestore.DocumentSnapshot[], field: string): number {
  const docs = Array.isArray(snapshot) ? snapshot : snapshot.docs;
  return docs.reduce((acc, doc) => acc + (doc.data()?.[field] || 0), 0);
}
