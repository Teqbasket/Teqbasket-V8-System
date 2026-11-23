/**
 * APN Genkit Dev Registry
 * 
 * Entry point for the Genkit Developer UI (npm run genkit:dev).
 * Forensicially imports all active flows and tools to ensure visibility in traces.
 */

import './genkit';

// Register all mission-critical flows
import './flows/visitor-chat-flow';

console.log('✅ APN Intelligence Mesh: Discovery Nodes Registered for Tracing.');
