
import { config } from 'dotenv';
config();

import '@/ai/flows/ai-service-project-finder.ts';
import '@/ai/flows/send-welcome-email-flow.ts';
import '@/ai/flows/send-consultation-email-flow.ts';
import '@/ai/flows/send-developer-support-email-flow.ts';
import '@/ai/flows/send-review-notification-flow.ts';
