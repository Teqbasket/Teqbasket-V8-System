import { NotificationEvent } from '@/types/domain';

/**
 * APN Notification Template Registry
 * Maps clinical events to branded titles and narratives.
 * The kernel automatically appends secure_link to email dispatches.
 * 
 * BATCH CAPABILITY: Templates now support 'count' for digest propagation.
 */
export const NOTIFICATION_TEMPLATES: Record<NotificationEvent, (data: any) => { title: string; message: string }> = {
  PROJECT_CREATED: (d) => ({
    title: 'New Mission Initialized',
    message: `Production node "${d.title}" (${d.displayId}) has been successfully propagated to the registry.`
  }),
  PROJECT_ASSIGNMENT: (d) => ({
    title: 'New Mission Assignment',
    message: `You have been clinically assigned to project: "${d.title}" (${d.displayId}).`
  }),
  PROJECT_ACTIVATED: (d) => ({
    title: 'Project Live Propagation',
    message: `Mission "${d.title}" is now ACTIVE and visible to the client identity node.`
  }),
  PROJECT_INITIALIZED: (d) => ({
    title: 'Project Node Online',
    message: `Your project "${d.title}" has been clinically activated. Production telemetry is now available in your portal.`
  }),
  PROJECT_STABILIZED: (d) => ({
    title: 'Mission Successfully Stabilized',
    message: `Mission "${d.title}" (${d.displayId}) has reached the COMPLETED state. Final delivery artifacts are being generated.\n\nPublic Feedback Request: ${d.reviewLink || 'N/A'}`
  }),
  BOOKING_SUBMITTED: (d) => ({
    title: 'New Service Request Initialized',
    message: `A new intake node (${d.displayId}) has been propagated by ${d.company || d.name}. ${d.advancePayment ? '[PRIORITY DEPOSIT PENDING]' : ''}`
  }),
  PAYMENT_VERIFIED: (d) => ({
    title: 'Priority Deposit Synchronized',
    message: `Capital node verified for ${d.company || d.name} (${d.displayId}).`
  }),
  PAYMENT_RECEIVED: (d) => ({
    title: 'Capital Node Verified',
    message: `Invoice ${d.displayId} has been settled via Stripe. Total: $${d.total?.toLocaleString()}`
  }),
  AGREEMENT_SENT: (d) => ({
    title: 'New Strategic Instrument Ready',
    message: `An agreement node (${d.displayId}) has been initialized for your digital execution.`
  }),
  AGREEMENT_SIGN: (d) => ({
    title: 'Instrument Executed',
    message: `Strategic instrument ${d.displayId} has been signed by ${d.signerName}.`
  }),
  DEADLINE_ALERT: (d) => ({
    title: `Deadline Alert: ${d.title}`,
    message: `Production node ${d.displayId} has reached the ${d.label} milestone. Operational attention required.`
  }),
  TASK_ASSIGNMENT: (d) => ({
    title: d.priority === 'URGENT' ? 'URGENT MISSION ASSIGNMENT' : 'New Mission Task',
    message: `You have been assigned to task: ${d.title} [${d.displayId}] within Project: ${d.projectTitle}.`
  }),
  TASK_REVIEW_DECISION: (d) => ({
    title: d.decision === 'approve' ? 'Mission Node Approved' : 'Mission Node Refinement Required',
    message: `Decision recorded for ${d.displayId}: ${d.decision === 'approve' ? 'Node stabilized.' : 'Review feedback node injected.'}`
  }),
  SECURITY_ALERT: (d) => ({
    title: 'Security Handshake Anomaly',
    message: `A security event has been logged for identity node ${d.email}: ${d.reason}`
  }),
  DOMAIN_RENEWAL_ALERT: (d) => ({
    title: `Domain Expiry Alert: ${d.domain}`,
    message: `The domain registry for ${d.domain} reaches terminus in ${d.label}. Immediate capital stabilization required to prevent service disruption.`
  }),
  HOSTING_RENEWAL_ALERT: (d) => ({
    title: `Hosting Expiry Alert: ${d.domain}`,
    message: `The hosting environment for ${d.domain} reaches terminus in ${d.label}. Service isolation will occur if renewal is not synchronized.`
  }),
  CHAT_MESSAGE: (d) => ({
    title: 'New Intelligence in Mesh',
    message: `New communication node from ${d.senderName} in channel: ${d.channelName}.`
  }),
  EXECUTIVE_MONTHLY_REPORT: (d) => ({
    title: `Executive Performance Brief: ${d.period}`,
    message: `Greetings,\n\nThe executive performance brief for ${d.period} has been synthesized. \n\nRevenue Mesh: $${d.revenue}\nNet Stabilization: $${d.profit}\nActive Production Nodes: ${d.projectsStarted}\n\nTechnical oversight requires a review of the full intelligence dashboard.`
  }),
  LEAVE_REQUESTED: (d) => ({
    title: 'Personnel Leave Requested',
    message: `${d.name} has initialized a ${d.totalDays}-day ${d.type} leave request (${d.displayId}). Stabilization required.`
  }),
  LEAVE_APPROVED: (d) => ({
    title: 'Leave Node Stabilized',
    message: `Your leave request ${d.displayId} has been APPROVED. Your availability node is now synchronized with the calendar.`
  }),
  LEAVE_REJECTED: (d) => ({
    title: 'Leave Node Rejected',
    message: `Your leave request ${d.displayId} was not stabilized. Feedback: ${d.reviewNote}`
  }),
  REMINDER_ALERT: (d) => ({
    title: `Reminder: ${d.title}`,
    message: `This is a clinical reminder for mission node: ${d.title}. Scheduled Time: ${d.time_label}. Narrative: ${d.description || 'N/A'}`
  }),
  ONBOARDING_NODE_COMPLETED: (d) => ({
    title: 'Onboarding Milestone Synchronized',
    message: `Technical discovery node "${d.nodeLabel}" for mission "${d.title}" is now COMPLETED.`
  }),
  NEW_EMAIL_RECEIVED: (d) => ({
    title: d.count > 1 ? `${d.count} New Dispatches Received` : 'New Dispatch Received',
    message: d.count > 1 
      ? `${d.count} new technical dispatches have arrived in the ${d.mailboxName} registry.`
      : `A new message from ${d.senderName} has arrived in the ${d.mailboxName} registry.`
  }),
  APPOINTMENT_CONFIRMED: (d) => ({
    title: 'Meeting Mesh Confirmed',
    message: `Greetings ${d.clientName},\n\nThis is a professional confirmation for your discovery session: "${d.title}".\n\nTemporal Node: ${d.date} at ${d.time} (${d.timezone})\nHost: ${d.hostName}\nLocation/Link: ${d.location || 'Distributed Node'}\n\nReschedule Instructions: Please contact ${d.hostName} or reply to this dispatch to modify the temporal parameters.`
  }),
  APPOINTMENT_UPDATED: (d) => ({
    title: 'Meeting Registry Updated',
    message: `The parameters for your discovery session "${d.title}" have been recalibrated.\n\nNew Temporal Node: ${d.date} at ${d.time} (${d.timezone})\n\nPlease verify these updates in your calendar mesh.`
  }),
  APPOINTMENT_CANCELLED: (d) => ({
    title: 'Meeting Terminated',
    message: `Greetings ${d.clientName},\n\nYour discovery session "${d.title}" previously scheduled for ${d.date} has been CANCELLED and removed from the registry.`
  }),
};
