'use server';
/**
 * @fileOverview A flow to dispatch high-fidelity developer support email propagation via SMTP tunnel.
 * 
 * - sendDeveloperSupportEmail - Dispatches technical triage alerts to the engineering cluster.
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

const prompt = ai.definePrompt({
  name: 'devSupportEmailPrompt',
  input: { schema: DevSupportEmailInputSchema },
  prompt: `You are the V8 Support Dispatcher for Teqbasket Solutions.
Generate a technical brief for the engineering team based on this developer inquiry.

Developer: {{{devName}}} ({{{devEmail}}})
Category: {{{category}}}
Environment: {{{environment}}}
Region: {{{region}}}
Topic: {{{subject}}}
Payload: {{{message}}}

The brief should use high-tech architectural terminology, assign a priority node, and confirm the handshake is ready for SMTP propagation. 
Return only the HTML formatted body for the email.`,
});

const sendDeveloperSupportEmailFlow = ai.defineFlow(
  {
    name: 'sendDeveloperSupportEmailFlow',
    inputSchema: DevSupportEmailInputSchema,
    outputSchema: DevSupportEmailOutputSchema,
  },
  async (input) => {
    const { text } = await prompt(input);
    const nodeId = `NODE-SUP-${Math.random().toString(36).substring(7).toUpperCase()}`;
    
    // Propagate via SMTP Tunnel
    const result = await propagateMail({
      to: 'admin@teqbasket.com',
      subject: `[V8_SUPPORT_NODE] ${input.category}: ${input.subject}`,
      html: text || 'No content generated.',
    });
    
    return {
      propagationStatus: result.status === 'PROPAGATED' ? 'DELIVERED_TO_CLUSTER' : 'SIMULATED_LOGGED',
      nodeId,
      log: `Support handshake confirmed for ${input.devName}. Category: ${input.category}. Status: ${result.status}`
    };
  }
);
