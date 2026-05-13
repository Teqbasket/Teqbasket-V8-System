'use server';
/**
 * @fileOverview A flow to dispatch high-fidelity developer support email propagation via SMTP tunnel.
 * 
 * - sendDeveloperSupportEmail - Dispatches technical triage alerts to the engineering cluster and confirmation to the developer.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { propagateMail } from '../../lib/mail-service';

const DevSupportEmailInputSchema = z.object({
  devName: z.string(),
  devEmail: z.string().email(),
  category: z.string(),
  environment: z.string(),
  region: z.string(),
  subject: z.string(),
  message: z.string(),
});
export type DevSupportEmailInput = z.infer<typeof DevSupportEmailInputSchema>;

const DevSupportEmailOutputSchema = z.object({
  propagationStatus: z.string(),
  nodeId: z.string(),
  log: z.string(),
});
export type DevSupportEmailOutput = z.infer<typeof DevSupportEmailOutputSchema>;

export async function sendDeveloperSupportEmail(input: DevSupportEmailInput): Promise<DevSupportEmailOutput> {
  return sendDeveloperSupportEmailFlow(input);
}

const adminPrompt = ai.definePrompt({
  name: 'devSupportAdminPrompt',
  input: { schema: DevSupportEmailInputSchema },
  prompt: `You are the V8 Support Dispatcher. Generate a technical brief for the Engineering Cluster.

Developer: {{{devName}}} ({{{devEmail}}})
Category: {{{category}}}
Environment: {{{environment}}}
Region: {{{region}}}
Topic: {{{subject}}}
Payload: {{{message}}}

Instruction: Format as a professional HTML brief using high-tech architectural terminology. Assign a priority node.`,
});

const devConfirmPrompt = ai.definePrompt({
  name: 'devSupportConfirmPrompt',
  input: { schema: DevSupportEmailInputSchema },
  prompt: `You are the Teqbasket Handshake System. Generate a confirmation email for the developer.

Developer: {{{devName}}}
Inquiry: {{{subject}}}

The email should confirm the handshake has been established in the V8 mesh, mention that a lead architect has been assigned, and maintain an elite, high-tech tone. Return HTML only.`,
});

const sendDeveloperSupportEmailFlow = ai.defineFlow(
  {
    name: 'sendDeveloperSupportEmailFlow',
    inputSchema: DevSupportEmailInputSchema,
    outputSchema: DevSupportEmailOutputSchema,
  },
  async (input) => {
    const adminResponse = await adminPrompt(input);
    const devResponse = await devConfirmPrompt(input);
    const nodeId = `NODE-SUP-${Math.random().toString(36).substring(7).toUpperCase()}`;
    
    // 1. Propagate to Admin
    await propagateMail({
      to: 'admin@teqbasket.com',
      subject: `[V8_SUPPORT_ALERT] ${input.category}: ${input.subject}`,
      html: adminResponse.text || 'Manual triage required.',
    });

    // 2. Propagate to Developer (Handshake Confirmation)
    const result = await propagateMail({
      to: input.devEmail,
      subject: `Handshake Established: ${input.subject}`,
      html: devResponse.text || 'Your inquiry is being processed.',
    });
    
    return {
      propagationStatus: result.status === 'PROPAGATED' ? 'DELIVERED_TO_CLUSTER' : 'SIMULATED_LOGGED',
      nodeId,
      log: `Support handshake confirmed for ${input.devName}. Category: ${input.category}. Status: ${result.status}`
    };
  }
);
