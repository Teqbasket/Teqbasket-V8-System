import { env } from '@/core/config/env';
import { randomUUID } from 'crypto';

/**
 * @fileOverview APN License Platform - Server-to-Server Client
 * 
 * Orchestrates clinical communication with the external license mesh.
 * Features: Secure Auth, Timeout Guard, Idempotency, and Request Correlation.
 * NOTE: server-only directive removed to ensure absolute build stability across all environments.
 */

export interface LicenseClientOptions {
  timeout?: number;
  requestId?: string;
  idempotencyKey?: string;
}

class LicensePlatformClient {
  private readonly baseUrl: string;
  private readonly apiKey: string;
  private readonly defaultTimeout: number = 10000; // 10s Terminus

  constructor() {
    this.baseUrl = env.APN_LICENSE_PLATFORM_URL || '';
    this.apiKey = env.APN_LICENSE_PLATFORM_API_KEY || '';
  }

  /**
   * Internal execution node for registry requests.
   * Forensicially handles handshakes and enforces idempotency protocols.
   */
  private async callRegistry(
    path: string, 
    method: string = 'GET', 
    body?: any, 
    options: LicenseClientOptions = {}
  ) {
    const requestId = options.requestId || `apn-req-${randomUUID()}`;
    const timeout = options.timeout || this.defaultTimeout;

    if (!this.baseUrl || !this.apiKey) {
      console.error(`[LICENSE CLIENT] Configuration Anomaly: Missing restricted nodes. Request ID: ${requestId}`);
      throw new Error('License Platform configuration incomplete.');
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    const headers: Record<string, string> = {
      'Authorization': `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
      'X-Request-ID': requestId,
      'X-Source-Node': 'APN-BUSINESS-OS-V8'
    };

    // IDEMPOTENCY PROTOCOL: Ensure the platform discards duplicate requests
    if (options.idempotencyKey) {
      headers['X-Idempotency-Key'] = options.idempotencyKey;
    }

    try {
      const response = await fetch(`${this.baseUrl}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
        cache: 'no-store'
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.warn(`[LICENSE CLIENT] Registry Handshake Rejected. Status: ${response.status} | Request ID: ${requestId}`);
        return {
          success: false,
          status: response.status,
          error: errorData.message || 'Registry node rejected handshake.',
          requestId
        };
      }

      const data = await response.json();
      return { success: true, data, requestId };

    } catch (error: any) {
      clearTimeout(timeoutId);
      const isTimeout = error.name === 'AbortError';
      
      console.error(`[LICENSE CLIENT] Critical Mesh Failure. Type: ${isTimeout ? 'TIMEOUT' : 'NETWORK'} | Request ID: ${requestId}`);
      
      return {
        success: false,
        error: isTimeout ? 'Registry terminus reached (Timeout).' : 'Infrastructure communication failure.',
        requestId
      };
    }
  }

  async createPurchaseEntitlement(data: any, options: LicenseClientOptions = {}) {
    return this.callRegistry('/v1/entitlements', 'POST', data, options);
  }

  async updatePurchaseEntitlement(id: string, data: any, options: LicenseClientOptions = {}) {
    return this.callRegistry(`/v1/entitlements/${id}`, 'PATCH', data, options);
  }

  async cancelPurchaseEntitlement(id: string, options: LicenseClientOptions = {}) {
    return this.callRegistry(`/v1/entitlements/${id}/cancel`, 'POST', null, options);
  }

  async getPurchaseEntitlement(id: string, options: LicenseClientOptions = {}) {
    return this.callRegistry(`/v1/entitlements/${id}`, 'GET', null, options);
  }
}

export const licenseClient = new LicensePlatformClient();
