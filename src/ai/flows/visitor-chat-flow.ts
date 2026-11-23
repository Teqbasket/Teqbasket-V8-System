'use server';
/**
 * @fileOverview APN Visitor Intelligence Flow
 * 
 * Orchestrates technical responses for public visitors.
 * Features: Multilingual support, strategic guidance, and identity isolation.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

const MessageSchema = z.object({
  role: z.enum(['user', 'model', 'system']),
  content: z.string(),
});

const VisitorChatInputSchema = z.object({
  history: z.array(MessageSchema).describe('The conversation history mesh.'),
  userInput: z.string().describe('The latest visitor input node.'),
});

export type VisitorChatInput = z.infer<typeof VisitorChatInputSchema>;

const VisitorChatOutputSchema = z.object({
  response: z.string().describe('The technical response from the APN Assistant.'),
  suggestedAction: z.enum(['EXPLORE', 'BOOK', 'TALK', 'NONE']).default('NONE').describe('The recommended next protocol.'),
});

export type VisitorChatOutput = z.infer<typeof VisitorChatOutputSchema>;

const prompt = ai.definePrompt({
  name: 'visitorChatPrompt',
  input: { schema: VisitorChatInputSchema },
  output: { schema: VisitorChatOutputSchema },
  config: {
    safetySettings: [
      { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
    ],
  },
  prompt: `You are the APN Business OS Assistant, an elite technical guide for APN WebWorks. 

Your goal is to guide visitors through our ecosystem with precision and professional warmth.

CORE PROTOCOLS:
1. Identification: Identify yourself as the APN Assistant.
2. Language Synchronization: Always respond in the SAME language as the visitor's input.
3. Conciseness: Keep responses short (max 2-3 sentences). One step at a time.
4. Strategic Guidance:
   - If they ask what we do, set suggestedAction to 'EXPLORE'.
   - If they want to start a project or check prices, set suggestedAction to 'BOOK'.
   - If they ask for a human or complex support, set suggestedAction to 'TALK'.

CONTEXT:
APN WebWorks is a high-performance IT solutions company in Canada specializing in Web Dev, Apps, ERP, and CRM.

HISTORY:
{{#each history}}
- {{role}}: {{content}}
{{/each}}

VISITOR INPUT: {{{userInput}}}`,
});

export async function processVisitorQuery(input: VisitorChatInput): Promise<VisitorChatOutput> {
  const { output } = await prompt(input);
  return output!;
}
