
import type { SmsMessage } from '@/types/domain';

/**
 * APN Mock SMS Provider
 * Forensic logging for development and architectural testing.
 */
export interface SmsProvider {
  send(message: SmsMessage): Promise<{ success: boolean; providerRef?: string; error?: string }>;
}

export const apnMockSmsProvider: SmsProvider = {
  async send(message: SmsMessage) {
    // In a real environment, this would call Twilio/Vonage APIs
    console.log('--- [SMS DISPATCH MESH] ---');
    console.log(`TYPE: ${message.event}`);
    console.log(`TO: ${message.to}`);
    console.log(`BODY: ${message.body}`);
    console.log('---------------------------');
    
    return { 
      success: true, 
      providerRef: `apn-sms-mock-${Math.random().toString(36).slice(2)}` 
    };
  }
};
