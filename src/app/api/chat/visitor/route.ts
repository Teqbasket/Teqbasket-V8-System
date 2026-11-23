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
    console.error('[VISITOR CHAT API] Intelligence Handshake Failure:', error.message);
    return NextResponse.json({ 
      response: "The communication mesh is currently undergoing stabilization. Please try again in a few moments.",
      suggestedAction: 'NONE'
    }, { status: 500 });
  }
}
