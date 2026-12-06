
import { NextResponse } from 'next/server';
import { processVisitorQuery } from '@/ai/flows/visitor-chat-flow';

/**
 * APN Visitor Chat Gateway
 * 
 * Clinical bridge between the public UI and the Genkit intelligence mesh.
 * HARDENED: Surfaces specific technical narratives on failure.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = await processVisitorQuery(body);
    
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('[VISITOR CHAT API] Intelligence Handshake Failure:', error);
    
    const errorMessage = error.message || '';
    let responseText = "The communication mesh is currently undergoing stabilization. Our technical orchestrators have been notified of the resolution gap.";

    if (errorMessage.includes('index')) {
       responseText = "TECHNICAL ANOMALY: Registry discovery requires index stabilization. AI Chatbot temporarily degraded.";
    } else if (errorMessage.includes('API key')) {
       responseText = "TECHNICAL ANOMALY: Intelligence provider authentication failed.";
    }

    return NextResponse.json({ 
      response: responseText,
      suggestedAction: 'TALK' // Force talk mode on failure to allow human handover
    }, { status: 500 });
  }
}
