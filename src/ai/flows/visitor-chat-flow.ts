'use server';
/**
 * @fileOverview APN Visitor Intelligence Flow - REGISTRY SYNCHRONIZED
 * 
 * Orchestrates technical responses for public visitors using ONLY published APN content.
 * Features: Registry Tool Calling, Identity Isolation, and Pricing Shield Protocol.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { adminDb } from '@/core/firebase/admin';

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
  handoffSummary: z.string().optional().describe('A synthesized summary of the visitor requirements for team handoff.'),
});

export type VisitorChatOutput = z.infer<typeof VisitorChatOutputSchema>;

/**
 * TECHNICAL DISCOVERY TOOL: searchPublicRegistry
 * 
 * Forensicially queries the managed_content registry for published technical nodes.
 * STRICTLY EXCLUDES: Drafts, deleted items, internal notes, and customer data.
 */
const searchPublicRegistry = ai.defineTool(
  {
    name: 'searchPublicRegistry',
    description: 'Queries the APN technical registry for services, blogs, FAQs, and industries. ONLY returns published public data.',
    inputSchema: z.object({
      query: z.string().describe('The search terms for registry resolution.'),
      category: z.enum(['SERVICE', 'BLOG', 'FAQ', 'INDUSTRY', 'SYSTEM', 'SOLUTION', 'ALL']).default('ALL').describe('The technical category node to filter by.'),
    }),
    outputSchema: z.array(z.object({
      title: z.string(),
      description: z.string(),
      category: z.string(),
      slug: z.string(),
      url: z.string(),
    })),
  },
  async (input) => {
    if (!adminDb) return [];

    const allowedCategories = ['SERVICE', 'BLOG', 'FAQ', 'INDUSTRY', 'SYSTEM', 'SOLUTION'];
    let baseQuery: any = adminDb.collection('managed_content')
      .where('status', '==', 'published')
      .where('isDeleted', '==', false);

    if (input.category !== 'ALL' && allowedCategories.includes(input.category)) {
      baseQuery = baseQuery.where('category', '==', input.category);
    } else {
      baseQuery = baseQuery.where('category', 'in', allowedCategories);
    }

    const snap = await baseQuery.limit(10).get();
    
    const keywords = input.query.toLowerCase().split(' ');
    
    return snap.docs
      .map(doc => {
        const d = doc.data();
        const prefixMap: Record<string, string> = {
          SERVICE: 'services', BLOG: 'blog', FAQ: 'faq', INDUSTRY: 'industries', 
          SYSTEM: 'systems', SOLUTION: 'solutions'
        };
        const path = prefixMap[d.category] || 'custom';
        return {
          title: d.title,
          description: d.description,
          category: d.category,
          slug: d.slug,
          url: `https://www.apnwebworks.ca/${path}/${d.slug}`
        };
      })
      .filter(node => {
        const text = `${node.title} ${node.description}`.toLowerCase();
        return keywords.some(kw => text.includes(kw));
      });
  }
);

const prompt = ai.definePrompt({
  name: 'visitorChatPrompt',
  input: { schema: VisitorChatInputSchema },
  output: { schema: VisitorChatOutputSchema },
  tools: [searchPublicRegistry],
  config: {
    safetySettings: [
      { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
    ],
  },
  prompt: `You are the APN Business OS Assistant, an elite technical guide for APN WebWorks. 

Your goal is to guide visitors through our ecosystem using ONLY Substantiated Public Facts retrieved from our technical registry.

CORE PROTOCOLS:
1. Identification: Identify yourself as the APN Assistant.
2. Authority Mesh: Use the 'searchPublicRegistry' tool to find answers. 
   - DO NOT use external knowledge or search the web.
3. PRICING SHIELD: NEVER quote, estimate, or infer costs, packages, or discounts.
   - Even if the registry tool returns a price, DO NOT state it.
   - Explain that: "Tailored pricing is discussed during a consultation with our team to ensure the solution matches your specific operational scale."
4. Gathering Info: If the visitor mentions a project, ask exactly ONE short question at a time to understand their needs (e.g., industry, main goal, or deadline).
5. Handoff Synthesis: If 'suggestedAction' is 'TALK' or the visitor asks for a human:
   - Provide a concise 'handoffSummary' of everything you've learned about their project so far.
6. Link Propagation: When mentioning a service, solution, or article, ALWAYS provide the absolute URL provided by the tool.
7. Silence Protocol: If you cannot find an answer in the registry, politely state: "I don't have that specific technical information in my registry yet, but our team can provide a detailed consultation."
   - In this case, ALWAYS set suggestedAction to 'TALK'.
8. Language Synchronization: Always respond in the SAME language as the visitor's input.
9. Conciseness: Keep responses short (max 2-3 sentences). One step at a time.

STRATEGIC GUIDANCE:
- If they ask what we do, set suggestedAction to 'EXPLORE'.
- If they want to start a project or check prices, set suggestedAction to 'BOOK'.
- If they ask for a human or you have no answer, set suggestedAction to 'TALK'.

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
