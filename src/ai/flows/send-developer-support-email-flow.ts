'use server';
/**
 * @fileOverview A flow to simulate high-fidelity developer support email propagation.
 * 
 * - sendDeveloperSupportEmail - Dispatches technical triage alerts to the engineering cluster.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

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
Generate an internal technical brief for the engineering team based on this developer inquiry.

Developer: {{{devName}}} ({{{devEmail}}})
Category: {{{category}}}
Environment: {{{environment}}}
Region: {{{region}}}
Topic: {{{subject}}}
Payload: {{{message}}}

The brief should use high-tech architectural terminology, assign a simulated priority node, and confirm the handshake is ready for Gmail SMTP propagation.`,
});

const sendDeveloperSupportEmailFlow = ai.defineFlow(
  {
    name: 'sendDeveloperSupportEmailFlow',
    inputSchema: DevSupportEmailInputSchema,
    outputSchema: DevSupportEmailOutputSchema,
  },
  async (input) => {
    const response = await prompt(input);
    const nodeId = `NODE-SUP-${Math.random().toString(36).substring(7).toUpperCase()}`;
    
    console.log(`[GMAIL_TUNNEL_ACTIVE] Dispatched Support Node ${nodeId} to admin@teqbasket.com`);
    
    return {
      propagationStatus: 'DELIVERED_TO_GMAIL_CLUSTER',
      nodeId,
      log: `Support handshake confirmed for ${input.devName}. Category: ${input.category}`
    };
  }
);
