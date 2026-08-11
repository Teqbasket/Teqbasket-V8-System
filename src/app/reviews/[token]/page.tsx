
'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  Star, 
  Send, 
  Loader2, 
  CheckCircle2, 
  ShieldCheck, 
  Cpu, 
  MessageSquare, 
  User, 
  Building2,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { getReviewByToken, submitPublicReview } from '@/app/actions/review-management';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

/**
 * APN Standalone Public Review Gateway
 * High-fidelity minimal form for clinical reputation capture.
 */
function ReviewFormContent() {
  const { token } = useParams();
  const router = useRouter();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reviewData, setReviewData] = useState<any>(null);

  const [form, setForm] = useState({
    rating: 0,
    content: '',
    displayName: '',
    companyName: '',
    consentToPublish: false
  });

  useEffect(() => {
    async function loadNode() {
      if (!token) return;
      const result = await getReviewByToken(token as string);
      if (result.success) {
        setReviewData(result);
        setForm(f => ({ ...f, displayName: result.clientName }));
      } else {
        setError(result.error);
      }
      setLoading(false);
    }
    loadNode();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.rating === 0) {
      toast({ variant: "destructive", title: "Incomplete Telemetry", description: "A technical rating is required." });
      return;
    }
    
    setSubmitting(true);
    try {
      const result = await submitPublicReview(token as string, form);
      if (result.success) {
        setSuccess(true);
      } else {
        toast({ variant: "destructive", title: "Sync Failed", description: result.error });
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 space-y-4">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Validating Registry Node...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-none glass-card p-12 text-center space-y-6 max-w-md mx-auto">
        <div className="w-16 h-16 bg-destructive/10 rounded-2xl flex items-center justify-center mx-auto border border-destructive/20">
          <AlertCircle className="w-8 h-8 text-destructive" />
        </div>
        <h2 className="text-2xl font-black tracking-tight">Invalid Handshake</h2>
        <p className="text-muted-foreground font-medium">{error}</p>
        <Button onClick={() => window.location.href = '/'} variant="outline" className="w-full">Return to Origin</Button>
      </Card>
    );
  }

  if (success) {
    return (
      <div className="max-w-md mx-auto text-center space-y-8 animate-fade-in-up">
        <div className="w-24 h-24 bg-green-500/10 rounded-[2.5rem] flex items-center justify-center mx-auto border border-green-500/20">
          <CheckCircle2 className="w-12 h-12 text-green-500" />
        </div>
        <div className="space-y-4">
          <h2 className="text-4xl font-black tracking-tighter text-gradient">Registry Stabilized</h2>
          <p className="text-muted-foreground font-medium text-lg leading-relaxed">
            Thank you for providing clinical feedback. Your reputation node has been synchronized with our global quality mesh.
          </p>
        </div>
        <Button onClick={() => window.location.href = '/'} className="w-full h-14 rounded-2xl font-black uppercase tracking-widest text-xs">
          Return to APN WebWorks
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-10 animate-fade-in-up">
      <div className="text-center space-y-4">
        <div className="inline-flex w-14 h-14 bg-primary rounded-2xl items-center justify-center shadow-2xl shadow-primary/20 mb-4">
          <Cpu className="w-7 h-7 text-primary-foreground" />
        </div>
        <h1 className="text-4xl font-black tracking-tighter text-gradient leading-none">Feedback Handshake</h1>
        <p className="text-muted-foreground font-medium uppercase tracking-[0.2em] text-[10px]">
          Registry Phase: Final Reputation Capture
        </p>
      </div>

      <Card className="border-none glass-card shadow-[0_40px_100px_rgba(0,0,0,0.1)] rounded-[3rem] overflow-hidden">
        <CardHeader className="p-10 pb-6 text-center border-b border-border/10 bg-secondary/5">
          <CardTitle className="text-2xl font-black tracking-tight">Mission Experience</CardTitle>
          <CardDescription className="font-medium text-base mt-2">
            Greetings, {reviewData.clientName}. How would you rate the execution mesh for <span className="text-primary font-bold">{reviewData.projectName}</span>?
          </CardDescription>
        </CardHeader>
        
        <CardContent className="p-10 space-y-10">
          <form onSubmit={handleSubmit} className="space-y-10">
            {/* Precision Rating Node */}
            <div className="space-y-4 text-center">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary">Performance Rating</label>
              <div className="flex items-center justify-center gap-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setForm({...form, rating: star})}
                    onMouseEnter={() => setForm(f => ({ ...f, rating: star }))}
                    className="p-1 transition-all duration-300 hover:scale-125 focus:outline-none group"
                  >
                    <Star 
                      className={cn(
                        "w-12 h-12 transition-all duration-500",
                        form.rating >= star 
                          ? "fill-primary text-primary drop-shadow-[0_0_15px_rgba(var(--primary),0.4)]" 
                          : "text-muted-foreground/20 group-hover:text-primary/40"
                      )} 
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Narrative Component */}
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Feedback Narrative</label>
              <div className="relative">
                 <MessageSquare className="absolute left-6 top-6 w-5 h-5 text-muted-foreground/40" />
                 <Textarea 
                  placeholder="Describe your technical delivery experience..." 
                  className="min-h-[180px] pl-16 pt-6 rounded-[2rem] text-lg font-medium border-border/50 focus:ring-primary/20 bg-secondary/10"
                  value={form.content}
                  onChange={e => setForm({...form, content: e.target.value})}
                  required
                 />
              </div>
            </div>

            {/* Identity Components */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Public Display Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                  <Input 
                    placeholder="Full Name" 
                    className="pl-12 h-14 rounded-2xl font-bold"
                    value={form.displayName}
                    onChange={e => setForm({...form, displayName: e.target.value})}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Company (Optional)</label>
                <div className="relative">
                  <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                  <Input 
                    placeholder="Entity Hub" 
                    className="pl-12 h-14 rounded-2xl font-bold"
                    value={form.companyName}
                    onChange={e => setForm({...form, companyName: e.target.value})}
                  />
                </div>
              </div>
            </div>

            {/* Consent Protocols */}
            <div className="flex items-start space-x-4 p-6 bg-primary/5 rounded-[2rem] border border-primary/20">
              <Checkbox 
                id="consent" 
                checked={form.consentToPublish} 
                onCheckedChange={(c) => setForm({...form, consentToPublish: c === true})} 
              />
              <div className="space-y-1">
                <label htmlFor="consent" className="text-sm font-bold leading-tight cursor-pointer">
                  Consent to Public Propagation
                </label>
                <p className="text-[10px] text-muted-foreground leading-relaxed uppercase tracking-widest">
                  I authorize APN WebWorks to display this feedback in the public portfolio and reputation mesh.
                </p>
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full h-16 rounded-[2rem] text-sm font-black uppercase tracking-[0.2em] shadow-2xl shadow-primary/30 group"
              disabled={submitting || form.rating === 0}
            >
              {submitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Send className="w-5 h-5 mr-2 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />}
              Synchronize Feedback
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="flex items-center justify-center gap-3 opacity-40">
        <ShieldCheck className="w-4 h-4" />
        <p className="text-[8px] font-black uppercase tracking-[0.5em]">Forensic Reputation Mesh • Protected Node</p>
      </div>
    </div>
  );
}

export default function ReviewGatewayPage() {
  return (
    <div className="min-h-screen bg-background p-6 md:p-12 lg:p-24 relative overflow-hidden flex items-center justify-center">
      <div className="absolute inset-0 -z-10 liquid-mesh opacity-30" />
      <Suspense fallback={<Loader2 className="w-10 h-10 animate-spin text-primary" />}>
        <ReviewFormContent />
      </Suspense>
    </div>
  );
}
