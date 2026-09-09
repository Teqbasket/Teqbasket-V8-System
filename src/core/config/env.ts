
/**
 * APN Business OS - Secure Environment Kernel
 * Validates and orchestrates configuration across the ecosystem.
 */
import { z } from 'zod';

const clientEnvSchema = z.object({
  NEXT_PUBLIC_FIREBASE_API_KEY: z.string().min(1, "Firebase API Key is required"),
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: z.string().min(1, "Firebase Auth Domain is required"),
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: z.string().min(1, "Firebase Project ID is required"),
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: z.string().min(1, "Firebase Storage Bucket is required"),
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: z.string().min(1, "Firebase Messaging Sender ID is required"),
  NEXT_PUBLIC_FIREBASE_APP_ID: z.string().min(1, "Firebase App ID is required"),
  NEXT_PUBLIC_APP_URL: z.string().url().optional(),
  NEXT_PUBLIC_ROOT_DOMAIN: z.string().default('apnwebworks.ca'),
  NEXT_PUBLIC_TEAM_SUBDOMAIN_MODE: z.string().optional().default('false'),
});

const serverEnvSchema = z.object({
  // Security Registry
  ENCRYPTION_SECRET: z.string().min(16, "Encryption secret must be at least 16 characters"),
  
  // Firebase Admin SDK
  FIREBASE_ADMIN_PROJECT_ID: z.string().min(1).optional(),
  FIREBASE_ADMIN_CLIENT_EMAIL: z.string().email().optional(),
  FIREBASE_ADMIN_PRIVATE_KEY: z.string().min(1).optional(),
  
  // Stripe Integration
  STRIPE_SECRET_KEY: z.string().min(1).optional(),
  STRIPE_WEBHOOK_SECRET: z.string().min(1).optional(),
  
  // Mail Infrastructure
  SMTP_HOST: z.string().min(1).optional(),
  SMTP_PORT: z.string().min(1).optional(),
  SMTP_USER: z.string().min(1).optional(),
  SMTP_PASS: z.string().min(1).optional(),
  
  // SMS Infrastructure
  SMS_GATEWAY_API_KEY: z.string().min(1).optional(),

  // APN License Platform Integration
  APN_LICENSE_PLATFORM_URL: z.string().url().optional(),
  APN_LICENSE_PLATFORM_API_KEY: z.string().min(1).optional(),
  APN_LICENSE_PLATFORM_WEBHOOK_SECRET: z.string().min(1).optional(),
});

const isServer = typeof window === 'undefined';

const processEnv = {
  NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  NEXT_PUBLIC_FIREBASE_APP_ID: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_ROOT_DOMAIN: process.env.NEXT_PUBLIC_ROOT_DOMAIN,
  NEXT_PUBLIC_TEAM_SUBDOMAIN_MODE: process.env.NEXT_PUBLIC_TEAM_SUBDOMAIN_MODE,
  ENCRYPTION_SECRET: process.env.ENCRYPTION_SECRET,
  FIREBASE_ADMIN_PROJECT_ID: process.env.FIREBASE_ADMIN_PROJECT_ID,
  FIREBASE_ADMIN_CLIENT_EMAIL: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
  FIREBASE_ADMIN_PRIVATE_KEY: process.env.FIREBASE_ADMIN_PRIVATE_KEY,
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET,
  SMTP_HOST: process.env.SMTP_HOST,
  SMTP_PORT: process.env.SMTP_PORT,
  SMTP_USER: process.env.SMTP_USER,
  SMTP_PASS: process.env.SMTP_PASS,
  SMS_GATEWAY_API_KEY: process.env.SMS_GATEWAY_API_KEY,
  APN_LICENSE_PLATFORM_URL: process.env.APN_LICENSE_PLATFORM_URL,
  APN_LICENSE_PLATFORM_API_KEY: process.env.APN_LICENSE_PLATFORM_API_KEY,
  APN_LICENSE_PLATFORM_WEBHOOK_SECRET: process.env.APN_LICENSE_PLATFORM_WEBHOOK_SECRET,
};

// Validate Client Variables
const clientResult = clientEnvSchema.safeParse(processEnv);
if (!clientResult.success) {
  console.error('❌ Invalid Client Environment Configuration:', clientResult.error.format());
}

// Validate Server Variables (Only on server)
let serverResult = { success: true, data: {} };
if (isServer) {
  serverResult = serverEnvSchema.safeParse(processEnv) as any;
  if (!serverResult.success) {
    console.warn('⚠️ Missing/Invalid Server Secrets:', (serverResult as any).error.format());
  }
}

export const env = {
  ...(clientResult.success ? clientResult.data : {}),
  ...(isServer && (serverResult as any).success ? (serverResult as any).data : {}),
} as z.infer<typeof clientEnvSchema> & Partial<z.infer<typeof serverEnvSchema>>;
