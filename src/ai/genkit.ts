import { genkit, z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * APN Genkit Intelligence Kernel
 * 
 * Orchestrates the generative AI mesh for the Business OS.
 * Standardized on Genkit v1.x and Gemini Flash for high-velocity technical discovery.
 */

export const ai = genkit({
  plugins: [
    googleAI(),
  ],
  model: googleAI.model('gemini-flash-latest'),
});

export { z };
