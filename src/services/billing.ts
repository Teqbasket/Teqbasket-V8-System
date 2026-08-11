
import 'server-only';
import Stripe from 'stripe';
import { env } from '@/core/config/env';

/**
 * APN Business OS - Billing & Stripe Kernel
 * Synchronizes financial handshakes with the global banking mesh.
 */

export const stripe = env.STRIPE_SECRET_KEY 
  ? new Stripe(env.STRIPE_SECRET_KEY, { apiVersion: '2025-01-27' }) 
  : null;

export async function createBookingCheckoutSession(params: {
  bookingId: string;
  customerEmail: string;
  amount: number;
  description: string;
}) {
  if (!stripe) {
    console.warn('[BILLING KERNEL] Stripe not initialized. Skipping session creation.');
    return null;
  }

  try {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002';

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `APN OS: ${params.description}`,
              description: `Priority Intake Deposit for Registry ID: ${params.bookingId}`,
            },
            unit_amount: params.amount * 100, // Cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      customer_email: params.customerEmail,
      success_url: `${appUrl}/bookings/success?session_id={CHECKOUT_SESSION_ID}&id=${params.bookingId}`,
      cancel_url: `${appUrl}/bookings/new?canceled=true`,
      metadata: {
        bookingId: params.bookingId,
        nodeType: 'BKG_ADVANCE_DEPOSIT',
      },
    });

    return session;
  } catch (error) {
    console.error('[BILLING KERNEL] Checkout Session Error:', error);
    throw new Error('Failed to initialize secure payment handshake.');
  }
}

export async function verifyWebhookSignature(payload: string, signature: string) {
  if (!stripe || !env.STRIPE_WEBHOOK_SECRET) {
    throw new Error('Security Kernel: Stripe Webhook Configuration Incomplete');
  }
  return stripe.webhooks.constructEvent(payload, signature, env.STRIPE_WEBHOOK_SECRET);
}
