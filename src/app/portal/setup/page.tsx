'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useFirestore, useCollection } from '@/firebase';
import { collection, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShieldCheck, Loader2, Cpu, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import Link from 'next/link';

function SetupContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const db = useFirestore();
  const email = searchParams.get('email');
  
  const [passcode, setPasscode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !email) return;

    setVerifying(true);
    setError(null);

    try {
      const q = query(collection(db, 'customers'), where('email', '==', email), where('passcode', '==', passcode));
      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        setError("Invalid passcode for this email address. Please check your welcome email.");
      } else {
        const customerDoc = snapshot.docs[0];
        await updateDoc(doc(db, 'customers', customerDoc.id), {
          portalActivated: true,
          status: 'Active',
          passcode: null // Clear temp passcode
        });
        setSuccess(true);
        toast({ title: "Portal Activated!", description: "You can now sign in using Google." });
      }
    } catch (e) {
      setError("An error occurred during verification. Please try again.");
    } finally {
      setVerifying(false);
    }
  };

  if (success) {
    return (
      <Card className="max-w-md w-full bg-secondary/20 border-border text-center">
        <CardHeader>
          <div className="mx-auto w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mb-4">
            <CheckCircle2 className="w-10 h-10 text-green-500" />
          </div>
          <CardTitle className="text-2xl">Account Verified</CardTitle>
          <CardDescription>Your Client Portal is now active. You can proceed to sign in with your Google account.</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <Link href="/">
            <Button className="w-full bg-primary h-12 text-lg font-bold">Go to Sign In</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-md w-full bg-secondary/20 border-border">
      <CardHeader className="text-center">
        <div className="mx-auto w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center mb-4">
          <ShieldCheck className="w-8 h-8 text-primary" />
        </div>
        <CardTitle className="text-2xl">Portal Activation</CardTitle>
        <CardDescription>Enter the temporary passcode sent to <strong>{email || 'your email'}</strong> to activate your portal.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleVerify} className="space-y-6">
          <div className="space-y-2">
            <Label>Security Passcode</Label>
            <Input 
              type="text" 
              placeholder="e.g. AB12CD34" 
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              className="h-14 text-center text-2xl font-mono tracking-widest uppercase"
              required
            />
          </div>

          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-center gap-3 text-destructive text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <Button type="submit" disabled={verifying || !email} className="w-full h-14 text-lg font-bold">
            {verifying ? <Loader2 className="w-6 h-6 animate-spin" /> : "Verify & Activate Portal"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export default function PasscodeSetupPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-background hero-gradient">
      <div className="mb-12 flex items-center gap-2">
        <div className="p-2 bg-primary rounded-lg">
          <Cpu className="w-8 h-8 text-white" />
        </div>
        <span className="font-headline font-bold text-2xl tracking-tighter uppercase">
          Teqbasket<span className="text-accent">Portal</span>
        </span>
      </div>
      
      <Suspense fallback={<Loader2 className="w-10 h-10 animate-spin text-primary" />}>
        <SetupContent />
      </Suspense>
    </div>
  );
}
