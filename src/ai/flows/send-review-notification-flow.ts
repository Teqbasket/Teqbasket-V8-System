
'use server';
/**
 * @fileOverview A flow to propagate high-fidelity review notifications via SMTP.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { propagateMail } from '../../lib/mail-service';

const ReviewNotificationInputSchema = z.object({
  customerName: z.string(),
  customerEmail: z.string().email(),
  rating: z.number(),
  comment: z.string(),
});
export type ReviewNotificationInput = z.infer<typeof ReviewNotificationInputSchema>;

const ReviewNotificationOutputSchema = z.object({
  status: z.string(),
  log: z.string(),
});
export type ReviewNotificationOutput = z.infer<typeof ReviewNotificationOutputSchema>;

export async function sendReviewNotification(input: ReviewNotificationInput): Promise<ReviewNotificationOutput> {
  return sendReviewNotificationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'reviewNotificationPrompt',
  input: { schema: ReviewNotificationInputSchema },
  prompt: `You are the V8 Reputation Orchestrator for Teqbasket Solutions.
A new technical endorsement has been ingested into the registry.

Customer: {{{customerName}}} ({{{customerEmail}}})
Rating Score: {{{rating}}}/5
Technical Feedback: {{{comment}}}

Instruction: Generate a professional HTML brief for the Administrative Node. Use architectural terminology and suggest if this node should be featured in the public mesh.`,
});

const sendReviewNotificationFlow = ai.defineFlow(
  {
    name: 'sendReviewNotificationFlow',
    inputSchema: ReviewNotificationInputSchema,
    outputSchema: ReviewNotificationOutputSchema,
  },
  async (input) => {
    const { text } = await prompt(input);
    
    await propagateMail({
      to: 'admin@teqbasket.com',
      subject: `[V8_REPUTATION_ALERT] New Endorsement: ${input.customerName}`,
      html: text || 'Manual triage required for new review node.',
    });
    
    return {
      status: 'PROPAGATED',
      log: `Review handshake notification dispatched for ${input.customerName}. Score: ${input.rating}`
    };
  }
);
