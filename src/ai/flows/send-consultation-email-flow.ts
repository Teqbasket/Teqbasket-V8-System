'use server';
/**
 * @fileOverview A flow to handle high-fidelity SMTP email propagation for discovery protocols.
 *
 * - sendConsultationEmails - Dispatches confirmation to the client and notification to the admin.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { propagateMail } from '../../lib/mail-service';

const ConsultationEmailInputSchema = z.object({
  clientName: z.string(),
  clientEmail: z.string().email(),
  date: z.string(),
  timeSlot: z.string(),
  topic: z.string(),
});
export type ConsultationEmailInput = z.infer<typeof ConsultationEmailInputSchema>;

const ConsultationEmailOutputSchema = z.object({
  clientStatus: z.string(),
  adminStatus: z.string(),
  log: z.string(),
});
export type ConsultationEmailOutput = z.infer<typeof ConsultationEmailOutputSchema>;

export async function sendConsultationEmails(input: ConsultationEmailInput): Promise<ConsultationEmailOutput> {
  return sendConsultationEmailsFlow(input);
}

const clientPrompt = ai.definePrompt({
  name: 'consultationClientEmailPrompt',
  input: { schema: ConsultationEmailInputSchema },
  prompt: `You are an architectural dispatcher for Teqbasket Solutions.
Generate a professional confirmation email for a Discovery Session.

Recipient: {{{clientName}}}
Temporal Coordinate: {{{date}}} at {{{timeSlot}}}
Technical Topic: {{{topic}}}

The email should confirm the handshake, maintain a high-tech V8 mesh tone, and assure the client that a lead architect has been assigned to the node. Return HTML only.`,
});

const adminPrompt = ai.definePrompt({
  name: 'consultationAdminEmailPrompt',
  input: { schema: ConsultationEmailInputSchema },
  prompt: `You are the Master Terminal Notification System.
Generate an internal alert for the Administrative Node regarding a new Discovery Handshake.

Client: {{{clientName}}} ({{{clientEmail}}})
Time: {{{date}}} @ {{{timeSlot}}}
Core Topic: {{{topic}}}

Instruction: Notify the engineering cluster to prepare a 30-minute architectural roadmap. Return HTML only.`,
});

const sendConsultationEmailsFlow = ai.defineFlow(
  {
    name: 'sendConsultationEmailsFlow',
    inputSchema: ConsultationEmailInputSchema,
    outputSchema: ConsultationEmailOutputSchema,
  },
  async (input) => {
    const clientResponse = await clientPrompt(input);
    const adminResponse = await adminPrompt(input);
    
    // Dispatch to Client
    await propagateMail({
      to: input.clientEmail,
      subject: 'Discovery Session Handshake Confirmed',
      html: clientResponse.text || '',
    });

    // Dispatch to Admin
    await propagateMail({
      to: 'admin@teqbasket.com',
      subject: `[V8_DISCOVERY_ALERT] New Handshake: ${input.clientName}`,
      html: adminResponse.text || '',
    });
    
    return {
      clientStatus: 'DELIVERED_TO_NODE',
      adminStatus: 'PROPAGATED_TO_CLUSTER',
      log: `Handshake confirmed for ${input.clientName} on ${input.date}`
    };
  }
);
