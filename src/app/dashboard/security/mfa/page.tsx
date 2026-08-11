
'use client';

import React, { useState } from 'react';
import { 
  ShieldCheck, 
  QrCode, 
  Key, 
  CheckCircle2, 
  AlertTriangle,
  Copy,
  Download,
  Loader2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/hooks/use-user';
import { initiateMfaEnrollment, finalizeMfaEnrollment } from '@/app/actions/mfa';

export default function MfaEnrollmentPage() {
  const [step, setStep] = useState<'intro' | 'setup' | 'verify' | 'complete'>('intro');
  const [qrCode, setQrCode] = useState('');
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [token, setToken] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { user } = useUser();
  const { toast } = useToast();

  const handleStartSetup = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const data = await initiateMfaEnrollment(user.uid, user.email!);
      setQrCode(data.qrCodeDataUri);
      setRecoveryCodes(data.recoveryCodes);
      setStep('setup');
    } catch (error) {
      toast({ variant: 'destructive', title: 'Setup Failed', description: 'Could not initiate MFA handshake.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const result = await finalizeMfaEnrollment(user.uid, token);
      if (result.success) {
        setStep('complete');
        toast({ title: 'MFA Enabled', description: 'Your account is now protected by neural identity verification.' });
      } else {
        toast({ variant: 'destructive', title: 'Invalid Code', description: 'Please check your authenticator app and try again.' });
      }
    } catch (error) {
      toast({ variant: 'destructive', title: 'System Error', description: 'Verification failed.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-12">
      <div className="space-y-2">
        <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
          Neural MFA
        </h1>
        <p className="text-muted-foreground text-lg font-medium">
          Harden your corporate identity with standards-based TOTP verification.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {step === 'intro' && (
          <Card className="border-none glass-card p-12 text-center space-y-8">
            <div className="w-24 h-24 bg-primary/10 rounded-[2.5rem] flex items-center justify-center mx-auto border border-primary/20">
              <ShieldCheck className="w-12 h-12 text-primary" />
            </div>
            <div className="space-y-4 max-w-xl mx-auto">
              <h2 className="text-3xl font-black tracking-tight">Protect Your Node</h2>
              <p className="text-muted-foreground font-medium text-lg">
                Multi-Factor Authentication adds a critical layer of protection to the APN Business OS, preventing unauthorized access even if your primary credentials are compromised.
              </p>
            </div>
            <Button size="lg" onClick={handleStartSetup} disabled={isLoading} className="shadow-2xl px-12">
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Key className="w-5 h-5 mr-2" />}
              Initiate Enrollment
            </Button>
          </Card>
        )}

        {step === 'setup' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-fade-in-up">
            <Card className="border-none glass-card p-8 flex flex-col items-center justify-center space-y-6">
              <h3 className="text-xl font-black tracking-tight">1. Scan Registry</h3>
              <div className="p-4 bg-white rounded-3xl shadow-inner">
                <img src={qrCode} alt="MFA QR Code" className="w-48 h-48" />
              </div>
              <p className="text-xs text-muted-foreground text-center font-bold uppercase tracking-widest max-w-xs">
                Scan this code with Google Authenticator, Authy, or Microsoft Authenticator.
              </p>
              <Button variant="outline" onClick={() => setStep('verify')} className="w-full">
                Registry Scanned
              </Button>
            </Card>

            <Card className="border-none glass-card p-8 space-y-6">
              <h3 className="text-xl font-black tracking-tight flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-500" />
                2. Recovery Nodes
              </h3>
              <p className="text-sm text-muted-foreground font-medium">
                Store these recovery codes in a secure vault. They are the only way to access your node if you lose your authenticator device.
              </p>
              <div className="grid grid-cols-2 gap-2 bg-secondary/20 p-4 rounded-2xl font-mono text-[10px] font-bold">
                {recoveryCodes.map((code, i) => (
                  <div key={i} className="flex items-center justify-between p-2 bg-background/50 rounded-lg border border-border/50">
                    {code}
                  </div>
                ))}
              </div>
              <div className="flex gap-3">
                <Button variant="secondary" className="flex-1 text-[10px] uppercase font-black tracking-widest">
                  <Download className="w-4 h-4 mr-2" /> Download
                </Button>
                <Button variant="secondary" className="flex-1 text-[10px] uppercase font-black tracking-widest">
                  <Copy className="w-4 h-4 mr-2" /> Copy
                </Button>
              </div>
            </Card>
          </div>
        )}

        {step === 'verify' && (
          <Card className="border-none glass-card p-12 max-w-md mx-auto space-y-8 animate-fade-in-up">
            <div className="text-center space-y-4">
              <h3 className="text-2xl font-black tracking-tight">Final Verification</h3>
              <p className="text-muted-foreground text-sm font-medium">
                Enter the 6-digit code from your app to confirm successful propagation.
              </p>
            </div>
            <div className="space-y-4">
              <Input 
                placeholder="000000" 
                className="h-14 text-2xl text-center font-black tracking-[0.5em]" 
                value={token}
                onChange={(e) => setToken(e.target.value.replace(/\D/g, '').slice(0, 6))}
              />
              <Button 
                onClick={handleVerify} 
                className="w-full h-12 shadow-2xl" 
                disabled={isLoading || token.length < 6}
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : "Stabilize Identity"}
              </Button>
            </div>
          </Card>
        )}

        {step === 'complete' && (
          <Card className="border-none glass-card p-16 text-center space-y-8 animate-fade-in-up">
            <div className="w-24 h-24 bg-green-500/10 rounded-[2.5rem] flex items-center justify-center mx-auto border border-green-500/20">
              <CheckCircle2 className="w-12 h-12 text-green-500" />
            </div>
            <div className="space-y-4">
              <h2 className="text-4xl font-black tracking-tight">Identity Secured</h2>
              <p className="text-muted-foreground font-medium text-lg max-w-md mx-auto">
                MFA is now active. Your future handshakes will require a neural token.
              </p>
            </div>
            <Button size="lg" onClick={() => window.location.href = '/dashboard'} className="shadow-2xl">
              Return to Hub
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}
