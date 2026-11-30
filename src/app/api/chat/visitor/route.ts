import { NextResponse } from 'next/server';
import { processVisitorQuery } from '@/ai/flows/visitor-chat-flow';

/**
 * APN Visitor Chat Gateway
 * 
 * Clinical bridge between the public UI and the Genkit intelligence mesh.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = await processVisitorQuery(body);
    
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('[VISITOR CHAT API] Intelligence Handshake Failure:', error);
    
    // Check for specific provider errors
    const errorMessage = error.message || '';
    if (errorMessage.includes('API key')) {
       console.error('[VISITOR CHAT API] Provider Authentication Error: GOOGLE_GENAI_API_KEY invalid or missing.');
    }

    return NextResponse.json({ 
      response: "The communication mesh is currently undergoing stabilization. Our technical orchestrators have been notified of the resolution gap.",
      suggestedAction: 'TALK' // Force talk mode on failure to allow human handover
    }, { status: 500 });
  }
}
