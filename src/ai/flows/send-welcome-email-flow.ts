'use server';
/**
 * @fileOverview A flow to generate and propagate a welcome email to new clients via SMTP.
 *
 * - sendWelcomeEmail - Triggers the welcome email process.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { propagateMail } from '../../lib/mail-service';

const WelcomeEmailInputSchema = z.object({
  customerName: z.string(),
  customerEmail: z.string().email(),
  passcode: z.string(),
});
export type WelcomeEmailInput = z.infer<typeof WelcomeEmailInputSchema>;

const WelcomeEmailOutputSchema = z.object({
  subject: z.string(),
  status: z.enum(['Sent', 'Failed']),
});
export type WelcomeEmailOutput = z.infer<typeof WelcomeEmailOutputSchema>;

export async function sendWelcomeEmail(input: WelcomeEmailInput): Promise<WelcomeEmailOutput> {
  return sendWelcomeEmailFlow(input);
}

const prompt = ai.definePrompt({
  name: 'welcomeEmailPrompt',
  input: { schema: WelcomeEmailInputSchema },
  prompt: `You are an automated communications assistant for Teqbasket Solutions.
Generate a professional, welcoming, and modern email for a new client.

Client Name: {{{customerName}}}
Client Email: {{{customerEmail}}}
Temporary Passcode: {{{passcode}}}
Setup Link: http://localhost:9002/portal/setup?email={{{customerEmail}}}

The email should:
1. Welcome them to Teqbasket Solutions.
2. Explain that their account is ready.
3. Provide the temporary passcode and instructions to use the setup link.
4. Maintain a high-tech, innovative tone.
Return only HTML formatting.`,
});

const sendWelcomeEmailFlow = ai.defineFlow(
  {
    name: 'sendWelcomeEmailFlow',
    inputSchema: WelcomeEmailInputSchema,
    outputSchema: WelcomeEmailOutputSchema,
  },
  async (input) => {
    const { text } = await prompt(input);
    const subject = 'Welcome to Teqbasket - Identity Initialized';
    
    await propagateMail({
      to: input.customerEmail,
      subject,
      html: text || '',
    });
    
    return {
      subject,
      status: 'Sent',
    };
  }
);
