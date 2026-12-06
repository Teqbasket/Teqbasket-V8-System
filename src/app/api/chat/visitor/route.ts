
import { NextResponse } from 'next/server';
import { processVisitorQuery } from '@/ai/flows/visitor-chat-flow';

/**
 * APN Visitor Chat Gateway - STABILIZED v2.0
 * 
 * Clinical bridge between the public UI and the Genkit intelligence mesh.
 * HARDENED: Enforces JSON-only response mesh even on critical mission failure.
 */
export async function POST(request: Request) {
  try {
    // 1. Logic Node: Request Integrity Check
    const rawBody = await request.text();
    if (!rawBody) {
       return NextResponse.json({ 
         response: "Mission payload empty. Registry handshake aborted.",
         suggestedAction: 'TALK'
       }, { status: 400 });
    }

    let body;
    try {
      body = JSON.parse(rawBody);
    } catch (e) {
      return NextResponse.json({ 
        response: "Registry node syntax error. Malformed mission data.",
        suggestedAction: 'TALK'
      }, { status: 400 });
    }

    // 2. Intelligence Handshake
    const result = await processVisitorQuery(body);
    
    return NextResponse.json(result);

  } catch (error: any) {
    console.error('[VISITOR CHAT API] Intelligence Handshake Failure:', error);
    
    const errorMessage = error.message || '';
    let responseText = "The communication mesh is currently undergoing stabilization. Our technical orchestrators have been notified of the resolution gap.";

    // 3. Technical Error Mapping
    if (errorMessage.includes('index')) {
       responseText = "TECHNICAL ANOMALY: Registry discovery requires index stabilization. AI Chatbot temporarily degraded.";
    } else if (errorMessage.includes('API key')) {
       responseText = "TECHNICAL ANOMALY: Intelligence provider authentication failed. Secret mesh node restricted.";
    } else if (errorMessage.includes('timeout') || errorMessage.includes('deadline')) {
       responseText = "TECHNICAL ANOMALY: Registry terminus reached (Timeout). High mission density detected.";
    }

    return NextResponse.json({ 
      response: responseText,
      suggestedAction: 'TALK', // Force talk mode on failure to allow human handover
      errorNode: errorMessage
    }, { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
