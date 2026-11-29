import type { SmsEvent } from '@/types/domain';
import { parseTemplate } from '@/lib/template-parser';

/**
 * APN SMS Template Registry
 * character-optimized narratives for high-velocity mobile propagation.
 */

export const SMS_TEMPLATES: Record<SmsEvent, (data: any) => string> = {
  OTP: (d) => `APN Business OS: Your secure access token is ${d.otp}. Valid for 5 minutes.`,
  
  TRANSACTIONAL: (d) => `APN OS: Action required for ${d.title || 'your record'}. View details: ${d.secure_link}`,
  
  RENEWAL_REMINDER: (d) => `APN OS: Renewal target approaching for ${d.title}. Terminus: ${d.due_date}. Secure link: ${d.secure_link}`,
  
  PAYMENT_REMINDER: (d) => `APN OS: Capital handshake pending. Invoice ${d.displayId} is due ${d.due_date}. Total: ${d.amount}. Pay: ${d.secure_link}`,
  
  CRITICAL_PROJECT_ALERT: (d) => `URGENT: Mission "${d.title}" requires immediate attention. Milestone: ${d.label}. ${d.secure_link}`,
  
  GENERAL_NOTIFICATION: (d) => `APN OS: New notification received. ${d.title}: ${d.secure_link}`,
  
  APPOINTMENT_CONFIRMED: (d) => `APN OS: Meeting Confirmed. "${d.title}" on ${d.date} at ${d.time} (${d.timezone}). Host: ${d.hostName}. Link: ${d.location}`,
  
  APPOINTMENT_UPDATED: (d) => `APN OS: Meeting Updated. "${d.title}" is now at ${d.time} on ${d.date}. Check your portal for link.`,
  
  APPOINTMENT_CANCELLED: (d) => `APN OS: Meeting CANCELLED. "${d.title}" for ${d.date} has been removed from the registry.`
};

export function renderSms(event: SmsEvent, data: any): string {
  const templateFn = SMS_TEMPLATES[event];
  if (!templateFn) return `APN OS: New update. View: ${data.secure_link || 'dashboard'}`;
  
  // First run through our template parser for any cross-mesh variables
  const rawBody = templateFn(data);
  return parseTemplate(rawBody, data);
}
