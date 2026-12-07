'use server';
/**
 * @fileOverview APN Tool Intelligence Flow
 * 
 * Orchestrates technical descriptions and APN usage narratives for the technology registry.
 * - generateToolSpecs - Synthesizes tool metadata.
 * - ToolSpecsInput - Tool name.
 * - ToolSpecsOutput - Description and APN Usage.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ToolSpecsInputSchema = z.object({
  toolName: z.string().describe('The name of the technical tool or framework.'),
});
export type ToolSpecsInput = z.infer<typeof ToolSpecsInputSchema>;

const ToolSpecsOutputSchema = z.object({
  description: z.string().describe('A short, accurate 1-2 sentence explanation of what the tool does.'),
  apnUsage: z.string().describe('A short explanation of how the APN team uses it within the Business OS (Next.js, React, Firebase, Genkit context).'),
});
export type ToolSpecsOutput = z.infer<typeof ToolSpecsOutputSchema>;

export async function generateToolSpecs(input: ToolSpecsInput): Promise<ToolSpecsOutput> {
  const { output } = await toolSpecsPrompt(input);
  return output!;
}

const toolSpecsPrompt = ai.definePrompt({
  name: 'toolSpecsPrompt',
  input: { schema: ToolSpecsInputSchema },
  output: { schema: ToolSpecsOutputSchema },
  prompt: `You are the APN Technical Architect. Your goal is to provide high-fidelity metadata for our technology registry.

Tool Name: {{toolName}}

CONTEXT:
APN WebWorks uses the "APN Business OS", a high-performance ecosystem built with:
- Framework: Next.js 15 (App Router), React 19.
- Logic: TypeScript, Tailwind CSS.
- Registry: Firebase Firestore (Real-time Mesh), Firebase Auth, Firebase Storage.
- Infrastructure: AWS Lightsail, cPanel propagation mesh.
- AI: Genkit with Gemini Flash for intelligence orchestration.

INSTRUCTIONS:
1. Description: Provide a clinical, professional summary of the tool.
2. APN Usage: Explain specifically how this tool is used within the APN stack described above. 
3. Accuracy: If the tool is a database, explain it as a registry node. If it's a hosting provider, explain it as a propagation node.
4. If the tool is not standard, provide a neutral technical draft.

Maintain a professional, mission-critical tone consistent with the Business OS branding.`,
});
