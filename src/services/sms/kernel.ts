
import 'server-only';
import { adminDb } from '@/core/firebase/admin';
import { renderSms } from './templates';
import { apnMockSmsProvider } from './providers/mock-provider';
import type { SmsEvent, SmsMessage } from '@/types/domain';

/**
 * APN SMS Abstraction Kernel
 * Orchestrates clinical propagation of SMS nodes across the ecosystem.
 */

export async function dispatchSms(
  recipientUid: string,
  event: SmsEvent,
  data: Record<string, any>
) {
  try {
    // 1. Resolve Identity and Compliance Status
    const userDoc = await adminDb.collection('users').doc(recipientUid).get();
    if (!userDoc.exists) return;

    const profile = userDoc.data()!;
    
    // Compliance Check: OPT-OUT logic
    // We allow OTP dispatches even if opted out for security stabilization
    if (profile.smsOptOut && event !== 'OTP') {
      console.warn(`[SMS KERNEL] Propagation blocked: Identity ${recipientUid} has active opt-out.`);
      return;
    }

    if (!profile.phone) {
      console.warn(`[SMS KERNEL] Missing destination node for identity ${recipientUid}.`);
      return;
    }

    // 2. Synthesize Narrative
    const body = renderSms(event, data);

    // 3. Handshake with Configured Provider
    // Future-ready: Load provider from secure env kernel
    const provider = apnMockSmsProvider;
    
    const result = await provider.send({
      to: profile.phone,
      body,
      event,
      metadata: { recipientUid, ...data.metadata }
    });

    if (result.success) {
      // 4. Log Communication Node
      await adminDb.collection('sms_ledger').add({
        recipientUid,
        phone: profile.phone,
        event,
        body,
        providerRef: result.providerRef,
        status: 'DISPATCHED',
        createdAt: new Date(),
        isDeleted: false
      });
    }

    return result;
  } catch (error) {
    console.error('[SMS KERNEL] Critical Failure:', error);
    return { success: false, error: 'Kernel Handshake Timeout' };
  }
}
