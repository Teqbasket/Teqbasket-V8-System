import Stripe from 'stripe';
import { env } from '@/core/config/env';

/**
 * APN Business OS - Billing & Stripe Kernel
 * Synchronizes financial handshakes with the global banking mesh.
 * Enforces metadata propagation for forensic webhook anchoring.
 */

export const stripe = env.STRIPE_SECRET_KEY 
  ? new Stripe(env.STRIPE_SECRET_KEY, { apiVersion: '2025-01-27' }) 
  : null;

export interface LicenseCheckoutMetadata {
  productId: string;
  licenseType: string;
  plan: string;
  billingPeriod: string;
}

export async function createBookingCheckoutSession(params: {
  bookingId: string;
  customerEmail: string;
  amount: number;
  currency?: string;
  description: string;
  licenseMetadata?: LicenseCheckoutMetadata;
}) {
  if (!stripe) {
    console.warn('[BILLING KERNEL] Stripe not initialized. Skipping session creation.');
    return null;
  }

  const confirmedCurrency = (params.currency || 'usd').toLowerCase();

  try {
    const { getBookingUrl } = await import('@/lib/portal-urls');
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: confirmedCurrency,
            product_data: {
              name: `APN OS: ${params.description}`,
              description: `Priority Intake Deposit for Registry ID: ${params.bookingId}`,
            },
            unit_amount: Math.round(params.amount * 100), // Cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      customer_email: params.customerEmail,
      success_url: `${getBookingUrl({ success: true, id: params.bookingId })}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: getBookingUrl({ canceled: true }),
      metadata: {
        bookingId: params.bookingId,
        nodeType: 'BKG_ADVANCE_DEPOSIT',
        ...(params.licenseMetadata ? {
          licenseRequired: 'true',
          ...params.licenseMetadata
        } : {})
      },
      // Ensure metadata propagates to PaymentIntent for comprehensive webhook telemetry
      payment_intent_data: {
        metadata: {
          bookingId: params.bookingId,
          nodeType: 'BKG_ADVANCE_DEPOSIT',
          ...(params.licenseMetadata ? {
            licenseRequired: 'true',
            ...params.licenseMetadata
          } : {})
        }
      }
    });

    return session;
  } catch (error) {
    console.error('[BILLING KERNEL] Checkout Session Error:', error);
    throw new Error('Failed to initialize secure payment handshake.');
  }
}

export async function createInvoiceCheckoutSession(params: {
  invoiceId: string;
  displayId: string;
  customerEmail: string;
  amount: number;
  currency?: string;
  companyName: string;
  licenseMetadata?: LicenseCheckoutMetadata;
}) {
  if (!stripe) {
    console.warn('[BILLING KERNEL] Stripe not initialized.');
    return null;
  }

  const confirmedCurrency = (params.currency || 'usd').toLowerCase();

  try {
    const { getInvoiceLink } = await import('@/lib/portal-urls');
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: confirmedCurrency,
            product_data: {
              name: `APN Invoice Node: ${params.displayId}`,
              description: `Capital Stabilization for ${params.companyName}`,
            },
            unit_amount: Math.round(params.amount * 100),
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      customer_email: params.customerEmail,
      success_url: `${getInvoiceLink(params.invoiceId, true)}?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${getInvoiceLink(params.invoiceId, true)}?canceled=true`,
      metadata: {
        invoiceId: params.invoiceId,
        displayId: params.displayId,
        nodeType: 'INV_PAYMENT',
        ...(params.licenseMetadata ? {
          licenseRequired: 'true',
          ...params.licenseMetadata
        } : {})
      },
      payment_intent_data: {
        metadata: {
          invoiceId: params.invoiceId,
          displayId: params.displayId,
          nodeType: 'INV_PAYMENT',
          ...(params.licenseMetadata ? {
            licenseRequired: 'true',
            ...params.licenseMetadata
          } : {})
        }
      }
    });

    return session;
  } catch (error) {
    console.error('[BILLING KERNEL] Invoice Checkout Error:', error);
    throw new Error('Failed to initialize financial gateway.');
  }
}

export async function verifyWebhookSignature(payload: string, signature: string) {
  if (!stripe || !env.STRIPE_WEBHOOK_SECRET) {
    throw new Error('Security Kernel: Stripe Webhook Configuration Incomplete');
  }
  return stripe.webhooks.constructEvent(payload, signature, env.STRIPE_WEBHOOK_SECRET);
}
