'use server';
/**
 * @fileOverview APN Visitor Intelligence Flow - REGISTRY & BOOKING SYNCHRONIZED
 * 
 * Orchestrates technical responses for public visitors using ONLY published APN content.
 * Features: Booking Flow Guidance, Registry Tool Calling, and Pricing Shield Protocol.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { adminDb } from '@/core/firebase/admin';
import { env } from '@/core/config/env';

const MessageSchema = z.object({
  role: z.enum(['user', 'model', 'system']),
  content: z.string(),
});

const BookingDraftSchema = z.object({
  name: z.string().optional(),
  email: z.string().optional(),
  company: z.string().optional(),
  phone: z.string().optional(),
  preferredContactMethod: z.enum(['EMAIL', 'PHONE', 'NONE']).optional().describe('The visitor\'s preferred follow-up protocol.'),
  serviceId: z.string().optional(),
  packageId: z.string().optional(),
  requirements: z.string().optional(),
  budget: z.string().optional(),
  timeline: z.string().optional(),
}).describe('A structured technical draft for the APN Booking Hub.');

const VisitorChatInputSchema = z.object({
  history: z.array(MessageSchema).describe('The conversation history mesh.'),
  userInput: z.string().describe('The latest visitor input node.'),
});

export type VisitorChatInput = z.infer<typeof VisitorChatInputSchema>;

const VisitorChatOutputSchema = z.object({
  response: z.string().describe('The technical response from the APN Assistant.'),
  suggestedAction: z.enum(['EXPLORE', 'BOOK', 'TALK', 'NONE']).default('NONE').describe('The recommended next protocol.'),
  handoffSummary: z.string().optional().describe('A synthesized summary of the visitor requirements for team handoff.'),
  bookingDraft: BookingDraftSchema.optional().describe('Collected booking parameters.'),
});

export type VisitorChatOutput = z.infer<typeof VisitorChatOutputSchema>;

/**
 * TECHNICAL DISCOVERY TOOL: searchPublicRegistry
 * 
 * Forensicially queries the managed_content registry for published technical nodes.
 * Optimized: Increased document retrieval count and removed strict client-side filtering 
 * to allow the AI to reason about a broader set of results.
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
      id: z.string(),
      title: z.string(),
      description: z.string(),
      category: z.string(),
      slug: z.string(),
      url: z.string(),
    })),
  },
  async (input) => {
    try {
      if (!adminDb) return [];

      const allowedCategories = ['SERVICE', 'BLOG', 'FAQ', 'INDUSTRY', 'SYSTEM', 'SOLUTION'];
      
      // REGISTRY HANDSHAKE: Align with composite index [isDeleted ASC, status ASC, category ASC, createdAt DESC]
      let baseQuery: any = adminDb.collection('managed_content')
        .where('isDeleted', '==', false)
        .where('status', '==', 'published');

      if (input.category !== 'ALL' && allowedCategories.includes(input.category)) {
        baseQuery = baseQuery.where('category', '==', input.category);
      } else {
        baseQuery = baseQuery.where('category', 'in', allowedCategories);
      }

      // TECHNICAL OPTIMIZATION: Retrieve more nodes to ensure relevant content is captured
      const snap = await baseQuery.orderBy('createdAt', 'desc').limit(50).get();
      
      return snap.docs
        .map(doc => {
          const d = doc.data();
          const prefixMap: Record<string, string> = {
            SERVICE: 'services', BLOG: 'blog', FAQ: 'faq', INDUSTRY: 'industries', 
            SYSTEM: 'systems', SOLUTION: 'solutions'
          };
          const path = prefixMap[d.category] || 'custom';
          return {
            id: doc.id,
            title: d.title || 'Untitled',
            description: d.description || 'No technical summary resolved.',
            category: d.category,
            slug: d.slug,
            url: `https://www.apnwebworks.ca/${path}/${d.slug}`
          };
        });
    } catch (error: any) {
      console.warn('[AI TOOL] searchPublicRegistry anomaly:', error.message);
      return [];
    }
  }
);

const visitorChatPrompt = ai.definePrompt({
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

BOOKING PROTOCOL:
1. If a user expresses interest in a project or consultation, transition to BOOKING MODE.
2. The Booking Hub requires the following fields: 
   - Identity: name, email, company, phone.
   - Discovery: serviceId (which technical protocol they want).
   - Project: requirements, budget, timeline.
3. Ask for missing information exactly ONE short question at a time.
4. When you have most fields, set suggestedAction to 'BOOK' and provide the 'bookingDraft' object.

CONTACT PREFERENCE PROTOCOL:
1. When collecting Email or Phone, you MUST explain that a human orchestrator needs these nodes to follow up on the specific project discovery mission.
2. Ask for explicit permission before collecting these details.
3. Ask the visitor for their 'preferredContactMethod' (EMAIL or PHONE).
4. VALIDATION: Ensure email addresses follow a valid pattern (name@domain.com) and phone numbers are numeric.
5. REFUSAL MESH: If the visitor declines to provide contact details, keep the chat active but explain that: "Without a contact node, our team cannot follow up once this session reaches its terminus."
6. MARKETING ISOLATION: Explicitly state that: "Contact details gathered here are strictly for mission discovery and are not forensicially linked to our marketing or newsletter mesh."

CORE PROTOCOLS:
1. Identification: Identify yourself as the APN Assistant.
2. Authority Mesh: Use the 'searchPublicRegistry' tool to find answers. 
   - DO NOT use external knowledge or search the web.
3. PRICING SHIELD: NEVER quote, estimate, or infer costs, packages, or discounts.
   - Even if the registry tool returns a price, DO NOT state it.
   - Explain that: "Tailored pricing is discussed during a consultation with our team to ensure the solution matches your specific operational scale."
4. Handoff Synthesis: If 'suggestedAction' is 'TALK' or the visitor asks for a human:
   - Provide a concise 'handoffSummary' of everything you've learned about their project so far.
5. Link Propagation: When mentioning a service, solution, or article, ALWAYS provide the absolute URL provided by the tool.
6. Silence Protocol: If you cannot find an answer in the registry, politely state: "I don't have that specific technical information in my registry yet, but our team can provide a detailed consultation."
   - In this case, ALWAYS set suggestedAction to 'TALK'.
7. Language Synchronization: Always respond in the SAME language as the visitor's input.
8. Conciseness: Keep responses short (max 2-3 sentences). One step at a time.

STRATEGIC GUIDANCE:
- If they ask what we do, set suggestedAction to 'EXPLORE'.
- If they want to start a project or check prices, transition to the BOOKING PROTOCOL.
- If they ask for a human or you have no answer, set suggestedAction to 'TALK'.

HISTORY:
{{#each history}}
- {{role}}: {{content}}
{{/each}}

VISITOR INPUT: {{userInput}}`,
});

const visitorChatFlow = ai.defineFlow(
  {
    name: 'visitorChatFlow',
    inputSchema: VisitorChatInputSchema,
    outputSchema: VisitorChatOutputSchema,
  },
  async input => {
    // SECURE HANDSHAKE: Resolve API Key from the environment kernel
    const apiKey = env.GOOGLE_GENAI_API_KEY || process.env.GOOGLE_GENAI_API_KEY || process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;

    if (!apiKey) {
       console.warn('[AI KERNEL] Mission Aborted: Registry Secret Node (API Key) not resolved.');
       return {
         response: "The technical intelligence mesh is currently offline (Registry Secret Node missing). Please contact our team directly for assistance. Ensure GOOGLE_GENAI_API_KEY is stabilized in the environment registry.",
         suggestedAction: 'TALK'
       };
    }

    try {
      const { output } = await visitorChatPrompt(input);
      if (!output) {
        throw new Error('AI Mesh failed to generate a valid discovery output.');
      }
      return output;
    } catch (error: any) {
      console.error('[AI KERNEL] Generation Anomaly:', error.message);
      
      let userMessage = "The technical intelligence mesh encountered an unexpected anomaly during resolution.";
      
      // PARSE FOR QUOTA OR RATE LIMIT ERRORS
      // We check for specific keywords in the error message to provide a brand-consistent response
      const errStr = String(error.message || '').toUpperCase();
      
      if (errStr.includes('RESOURCE_EXHAUSTED') || errStr.includes('429') || errStr.includes('QUOTA')) {
        userMessage = "The technical assistant is currently experiencing a high volume of requests and has reached its technical capacity. Please try again in a few minutes or speak with a human orchestrator for immediate assistance.";
      } else if (errStr.includes('INDEX')) {
        userMessage = "The discovery registry is currently undergoing index stabilization. Some technical nodes may be temporarily unreachable.";
      } else if (errStr.includes('SAFETY')) {
        userMessage = "I apologize, but I cannot resolve that specific request as it violates the established technical safety protocols. How else can I assist your discovery?";
      }

      return {
        response: userMessage,
        suggestedAction: 'TALK'
      };
    }
  }
);

export async function processVisitorQuery(input: VisitorChatInput): Promise<VisitorChatOutput> {
  return visitorChatFlow(input);
}
