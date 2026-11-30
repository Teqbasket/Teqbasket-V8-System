'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  ShieldCheck, 
  Camera, 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  ShieldAlert,
  Info,
  Upload,
  X,
  FileText,
  ImageIcon,
  FileCheck,
  File as FileIconLucide
} from 'lucide-react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { doc, onSnapshot } from 'firebase/firestore';
import { db, storage } from '@/core/firebase/client';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { submitIdentityVerification } from '@/app/actions/identity-verification';
import { optimizeImageToWebP } from '@/lib/image-optimization';
import { cn } from '@/lib/utils';

/**
 * APN Identity Verification Page - STABILIZED v1.6
 * 
 * Confirm your identity to access sensitive information and project nodes.
 * FIXED: Renamed shadowed File icon to FileIconLucide to prevent global constructor collision.
 */
export default function IdentityVerificationPage() {
  const { user } = useUser();
  const { toast } = useToast();
  const [consent, setConsent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [verification, setVerification] = useState<any>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);

  const [documentUrl, setDocumentUrl] = useState('');
  const [selfieUrl, setSelfieUrl] = useState('');
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  
  const docInputRef = useRef<HTMLInputElement>(null);
  const selfieInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user || !db) {
      setLoadingStatus(false);
      return;
    }
    
    let isMounted = true;
    const unsub = onSnapshot(doc(db, 'identityVerifications', user.uid), 
      (snap) => {
        if (!isMounted) return;
        setVerification(snap.exists() ? snap.data() : null);
        setLoadingStatus(false);
      }, 
      (error) => {
        if (!isMounted) return;
        console.warn('[IDENTITY MESH] Registry sync failure:', error.message);
        setLoadingStatus(false);
      }
    );
    
    return () => {
      isMounted = false;
      unsub();
    };
  }, [user]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'DOC' | 'SELFIE') => {
    const file = e.target.files?.[0];
    if (!file || !user || !storage) return;

    if (file.size > 5 * 1024 * 1024) {
      toast({ variant: "destructive", title: "File too large", description: "Verification assets must be under 5MB." });
      return;
    }

    const field = type === 'DOC' ? 'documentUrl' : 'selfieUrl';
    setUploadProgress(prev => ({ ...prev, [field]: 1 }));

    try {
      const optimizedBlob = await optimizeImageToWebP(file);
      const timestamp = Date.now();
      const storagePath = `identity/verifications/${user.uid}/${type}_${timestamp}.webp`;
      const storageRef = ref(storage, storagePath);
      
      const uploadTask = uploadBytesResumable(storageRef, optimizedBlob);

      uploadTask.on('state_changed',
        (snap) => {
          const progress = (snap.bytesTransferred / snap.totalBytes) * 100;
          setUploadProgress(prev => ({ ...prev, [field]: Math.max(progress, 1) }));
        },
        (error) => {
          toast({ variant: 'destructive', title: 'Upload Failed', description: error.message });
          setUploadProgress(prev => ({ ...prev, [field]: 0 }));
        },
        async () => {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          if (type === 'DOC') setDocumentUrl(url);
          else setSelfieUrl(url);
          setUploadProgress(prev => ({ ...prev, [field]: 0 }));
          toast({ title: "Asset Synchronized" });
        }
      );
    } catch (err: any) {
      toast({ variant: 'destructive', title: 'Processing Error', description: err.message });
      setUploadProgress(prev => ({ ...prev, [field]: 0 }));
    }
  };

  const handleSubmit = async () => {
    if (!user || !consent || !documentUrl || !selfieUrl) return;
    setIsSubmitting(true);
    try {
      const result = await submitIdentityVerification(user.uid, user.email!, {
        documentUrl,
        selfieUrl
      });
      
      if (result.success) {
        toast({ title: 'Request Sent', description: 'Your identity is now being reviewed by the Security Kernel.' });
      } else {
        toast({ variant: 'destructive', title: 'Submission Failed', description: result.error });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loadingStatus) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Syncing Verification Mesh...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-12">
      <div className="space-y-2">
        <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
          Verify Identity
        </h1>
        <p className="text-muted-foreground text-lg font-medium">
          Confirm your identity to access sensitive information and project nodes.
        </p>
      </div>

      {verification ? (
        <Card className="border-none glass-card p-12 text-center space-y-8 animate-fade-in-up rounded-[3rem]">
          <div className="w-24 h-24 bg-primary/10 rounded-[2.5rem] flex items-center justify-center mx-auto border border-primary/20 shadow-2xl">
            {verification.status === 'approved' ? (
              <CheckCircle2 className="w-12 h-12 text-green-500" />
            ) : verification.status === 'rejected' ? (
              <ShieldAlert className="w-12 h-12 text-destructive" />
            ) : (
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
            )}
          </div>
          <div className="space-y-4">
            <h2 className="text-4xl font-black tracking-tight uppercase leading-none">
              Status: <span className={cn(
                verification.status === 'approved' ? "text-green-500" : 
                verification.status === 'rejected' ? "text-destructive" : "text-primary"
              )}>{verification.status}</span>
            </h2>
            <p className="text-muted-foreground font-medium text-lg max-md mx-auto leading-relaxed">
              {verification.status === 'approved' 
                ? 'Your identity has been forensicially verified. Access to restricted registry nodes is now active.' 
                : verification.status === 'rejected'
                ? `Verification handshake failed: ${verification.reviewNote || 'Identity documentation could not be stabilized.'}`
                : 'Your identity request is currently being reviewed by a security officer. This process typically takes 12-24 hours.'}
            </p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-8 animate-fade-in-up">
          <Card className="border-none glass-card p-10 space-y-10 rounded-[3rem] shadow-3xl">
            <div className="flex items-start gap-8">
              <div className="w-20 h-20 bg-primary/10 rounded-[2rem] flex items-center justify-center shrink-0 border border-primary/20 shadow-inner">
                <ShieldCheck className="w-10 h-10 text-primary" />
              </div>
              <div className="space-y-4">
                <h3 className="text-3xl font-black tracking-tight uppercase">Assurance Protocol</h3>
                <p className="text-muted-foreground font-medium text-lg leading-relaxed">
                  Identity verification is a mandatory step for accessing corporate capital nodes and sensitive production artifacts. We securely process government-issued documents using encrypted storage.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div className="p-10 rounded-[2.5rem] bg-secondary/10 border-2 border-dashed border-border/50 text-center space-y-6 group hover:border-primary/40 transition-all">
                <div className="relative w-16 h-16 mx-auto">
                   {documentUrl ? (
                     <Image src={documentUrl} alt="" fill className="object-cover rounded-xl" unoptimized />
                   ) : (
                     <FileCheck className="w-12 h-12 text-muted-foreground/40 mx-auto" />
                   )}
                   {uploadProgress.documentUrl > 0 && (
                     <div className="absolute inset-0 bg-background/80 flex items-center justify-center rounded-xl">
                        <Loader2 className="w-6 h-6 animate-spin text-primary" />
                     </div>
                   )}
                </div>
                <div className="space-y-1">
                   <p className="text-[10px] font-black uppercase tracking-widest">Government ID</p>
                   <p className="text-[9px] text-muted-foreground font-medium">Passport or Driving License</p>
                </div>
                <Button 
                  variant="outline" 
                  onClick={() => docInputRef.current?.click()} 
                  className="w-full rounded-xl h-11 uppercase font-black text-[9px] tracking-widest gap-2"
                >
                  <Upload className="w-4 h-4" /> Select Document
                </Button>
                <input type="file" ref={docInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'DOC')} />
              </div>

              <div className="p-10 rounded-[2.5rem] bg-secondary/10 border-2 border-dashed border-border/50 text-center space-y-6 group hover:border-primary/40 transition-all">
                <div className="relative w-16 h-16 mx-auto">
                   {selfieUrl ? (
                     <Image src={selfieUrl} alt="" fill className="object-cover rounded-xl" unoptimized />
                   ) : (
                     <Camera className="w-12 h-12 text-muted-foreground/40 mx-auto" />
                   )}
                   {uploadProgress.selfieUrl > 0 && (
                     <div className="absolute inset-0 bg-background/80 flex items-center justify-center rounded-xl">
                        <Loader2 className="w-6 h-6 animate-spin text-primary" />
                     </div>
                   )}
                </div>
                <div className="space-y-1">
                   <p className="text-[10px] font-black uppercase tracking-widest">Live Selfie</p>
                   <p className="text-[9px] text-muted-foreground font-medium">Clear photo of your face</p>
                </div>
                <Button 
                  variant="outline" 
                  onClick={() => selfieInputRef.current?.click()} 
                  className="w-full rounded-xl h-11 uppercase font-black text-[9px] tracking-widest gap-2"
                >
                  <Upload className="w-4 h-4" /> Capture Photo
                </Button>
                <input type="file" ref={selfieInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'SELFIE')} />
              </div>
            </div>

            <div className="bg-primary/5 p-8 rounded-[2rem] border border-primary/15 space-y-4">
              <div className="flex items-start gap-4">
                <Checkbox id="consent" checked={consent} onCheckedChange={(c) => setConsent(c === true)} />
                <div className="space-y-1">
                  <label htmlFor="consent" className="text-xs font-black uppercase tracking-widest cursor-pointer opacity-80 leading-none">
                    I authorize clinical data processing
                  </label>
                  <p className="text-[10px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider">
                    I consent to the forensic verification of my provided documents for identity stabilization purposes.
                  </p>
                </div>
              </div>
            </div>

            <Button 
              onClick={handleSubmit} 
              disabled={!consent || isSubmitting || !documentUrl || !selfieUrl} 
              className="w-full h-16 text-sm font-black uppercase tracking-[0.2em] shadow-[0_20px_50px_rgba(var(--primary),0.3)] rounded-[1.5rem]"
            >
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <ShieldCheck className="w-5 h-5 mr-2" />}
              Initialize Verification Handshake
            </Button>
          </Card>

          <div className="flex items-center justify-center gap-4 opacity-40 select-none">
             <div className="h-px w-24 bg-border" />
             <Lock className="w-4 h-4" />
             <p className="text-[9px] font-black uppercase tracking-[0.5em]">AES-256-GCM PROTECTION MESH</p>
             <div className="h-px w-24 bg-border" />
          </div>
        </div>
      )}
    </div>
  );
}
