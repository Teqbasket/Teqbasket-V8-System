'use server';
/**
 * @fileOverview A flow to generate and simulate sending a welcome email to new clients.
 *
 * - sendWelcomeEmail - Triggers the welcome email process.
 * - WelcomeEmailInput - Input schema for the email flow.
 * - WelcomeEmailOutput - Output schema for the email flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const WelcomeEmailInputSchema = z.object({
  customerName: z.string(),
  customerEmail: z.string().email(),
  passcode: z.string(),
});
export type WelcomeEmailInput = z.infer<typeof WelcomeEmailInputSchema>;

const WelcomeEmailOutputSchema = z.object({
  subject: z.string(),
  htmlBody: z.string(),
  status: z.enum(['Sent', 'Failed']),
});
export type WelcomeEmailOutput = z.infer<typeof WelcomeEmailOutputSchema>;

export async function sendWelcomeEmail(input: WelcomeEmailInput): Promise<WelcomeEmailOutput> {
  return sendWelcomeEmailFlow(input);
}

const prompt = ai.definePrompt({
  name: 'welcomeEmailPrompt',
  input: { schema: WelcomeEmailInputSchema },
  output: { schema: WelcomeEmailOutputSchema },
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
5. Return the subject line and the HTML body.`,
});

const sendWelcomeEmailFlow = ai.defineFlow(
  {
    name: 'sendWelcomeEmailFlow',
    inputSchema: WelcomeEmailInputSchema,
    outputSchema: WelcomeEmailOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    
    // In a real production app, you would integrate with Resend, SendGrid, or Nodemailer here.
    // For this prototype, we simulate the 'Sent' status.
    console.log(`[SIMULATED EMAIL SENT TO ${input.customerEmail}]`);
    console.log(`Subject: ${output?.subject}`);
    
    return {
      subject: output?.subject || 'Welcome to Teqbasket!',
      htmlBody: output?.htmlBody || 'Welcome!',
      status: 'Sent',
    };
  }
);
