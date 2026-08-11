/**
 * APN Identity Verification Provider Abstraction
 * 
 * Provides a clinical interface for integrating with vetted 3rd party 
 * identity verification services (e.g., Onfido, Stripe Identity).
 */

export type VerificationResult = {
  status: 'success' | 'failure' | 'requires_review';
  providerRef: string;
  rawResponse?: any;
};

export interface IdentityVerificationProvider {
  /**
   * Initiates an automated verification session.
   */
  startSession(uid: string, metadata: Record<string, any>): Promise<string>;
  
  /**
   * Polls or receives verification status from the provider.
   */
  checkStatus(sessionId: string): Promise<VerificationResult>;
}

/**
 * Mock Provider for Ecosystem Scaffolding
 */
export const apnMockIdentityService: IdentityVerificationProvider = {
  async startSession(uid: string) {
    console.log(`[ID SERVICE] Initiating session for ${uid}`);
    return `apn-sess-${Math.random().toString(36).slice(2)}`;
  },
  async checkStatus(sessionId: string) {
    return {
      status: 'requires_review',
      providerRef: sessionId
    };
  }
};