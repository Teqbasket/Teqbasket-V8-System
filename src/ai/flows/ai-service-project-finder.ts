'use server';
/**
 * @fileOverview A TEQ Assistant flow that helps users discover relevant Teqbasket services or past projects.
 *
 * - aiServiceProjectFinder - A function that handles the inquiry for services and projects.
 * - AIServiceProjectFinderInput - The input type for the aiServiceProjectFinder function.
 * - AIServiceProjectFinderOutput - The return type for the aiServiceProjectFinder function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIServiceProjectFinderInputSchema = z.object({
  inquiry: z
    .string()
    .describe(
      'A natural language description of the user\'s business challenges or project requirements.'
    ),
});
export type AIServiceProjectFinderInput = z.infer<
  typeof AIServiceProjectFinderInputSchema
>;

const AIServiceProjectFinderOutputSchema = z.object({
  suggestedServices: z
    .array(
      z.object({
        name: z.string().describe('The name of the suggested Teqbasket service.'),
        description: z
          .string()
          .describe('A brief description of the suggested service and its relevance.'),
      })
    )
    .describe('A list of Teqbasket services relevant to the user inquiry.'),
  suggestedProjects: z
    .array(
      z.object({
        name: z.string().describe('The name of the suggested Teqbasket project/case study.'),
        description: z
          .string()
          .describe('A brief description of the suggested project and its relevance.'),
      })
    )
    .describe('A list of Teqbasket past projects/case studies relevant to the user inquiry.'),
});
export type AIServiceProjectFinderOutput = z.infer<
  typeof AIServiceProjectFinderOutputSchema
>;

export async function aiServiceProjectFinder(
  input: AIServiceProjectFinderInput
): Promise<AIServiceProjectFinderOutput> {
  return aiServiceProjectFinderFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiServiceProjectFinderPrompt',
  input: {schema: AIServiceProjectFinderInputSchema},
  output: {schema: AIServiceProjectFinderOutputSchema},
  prompt: `You are the TEQ Assistant for Teqbasket Solutions, an elite IT company specializing in custom software development, digital product marketplaces, cloud solutions, and AI integration. Your task is to help potential clients find relevant services or past projects based on their business challenges or project requirements.

Based on the user's input, provide a list of suggested Teqbasket services and a list of suggested past projects. For each suggestion, provide a name and a brief description explaining its relevance to the user's needs.

Maintain a professional, high-tech, and helpful persona.

Here are some examples of Teqbasket's typical offerings to guide you:
Services: Custom Web Development, Mobile App Development, Cloud Migration & Management, Data Analytics & AI, UI/UX Design, Cybersecurity Consulting, Digital Product Marketplace Setup, CRM Integration, IT Consulting, IT Support & Maintenance, DevOps Consulting, Enterprise Resource Planning (ERP) Solutions.
Projects: E-commerce Platform for Retailer X, AI-Powered Customer Support System for Company Y, Enterprise CRM Solution for Bank Z, Cloud Infrastructure Optimization for Startup A, Mobile Field Service App for Corporation B, Data Analytics Dashboard for Logistics Firm, Secure Payment Gateway Integration for Fintech Company.

User's business challenge/project requirements: {{{inquiry}}}`,
});

const aiServiceProjectFinderFlow = ai.defineFlow(
  {
    name: 'aiServiceProjectFinderFlow',
    inputSchema: AIServiceProjectFinderInputSchema,
    outputSchema: AIServiceProjectFinderOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
