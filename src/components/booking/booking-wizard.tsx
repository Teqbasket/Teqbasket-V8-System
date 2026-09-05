'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  CheckCircle2, 
  ChevronRight, 
  ChevronLeft, 
  Loader2, 
  Zap, 
  Shield, 
  Briefcase, 
  CreditCard, 
  Target,
  Layers,
  Save,
  X
} from 'lucide-react';
import { CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useToast } from '@/hooks/use-toast';
import { stabilizeBooking } from '@/app/actions/booking';
import { orderBy, where } from 'firebase/firestore';
import { useCurrency } from '@/components/currency-context';

const STORAGE_KEY = 'apn_booking_draft';

interface BookingWizardProps {
  initialPackageId?: string;
  isModal?: boolean;
  onClose?: () => void;
}

export function BookingWizard({ initialPackageId, isModal = false, onClose }: BookingWizardProps) {
  const [step, setStep] = useState(initialPackageId ? 1 : 1);
  const [isProcessing, setIsProcessing] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { selectedCurrency } = useCurrency();

  // Redirected to managed_content registry for high-fidelity synchronization
  const { data: services, loading: loadingServices } = useQueryMesh<any>('managed_content', [
    where('category', '==', 'SERVICE'),
    where('status', '==', 'published'),
    orderBy('displayOrder', 'asc')
  ]);
  
  const { data: packages, loading: loadingPackages } = useQueryMesh<any>('managed_content', [
    where('category', '==', 'PACKAGES'),
    where('status', '==', 'published'),
    orderBy('displayOrder', 'asc')
  ]);

  const [form, setForm] = useState<any>({
    name: '', email: '', company: '', phone: '',
    serviceId: '', packageId: initialPackageId || '', selectedAddOns: [],
    existingWebsite: '', brandingStatus: 'ready',
    requirements: '', budget: '', timeline: 'normal',
    referenceLinks: '', fileUrls: [], advancePayment: false
  });

  useEffect(() => {
    const draft = localStorage.getItem(STORAGE_KEY);
    if (draft && !initialPackageId) {
      try {
        setForm(prev => ({ ...prev, ...JSON.parse(draft) }));
      } catch (e) {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, [initialPackageId]);

  useEffect(() => {
    if (!initialPackageId) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    }
  }, [form, initialPackageId]);

  const skipSelection = !!initialPackageId;
  const totalSteps = 14;
  const progress = (step / totalSteps) * 100;

  const nextStep = () => {
    if (step === 1 && skipSelection) {
      setStep(4);
    } else {
      setStep(prev => Math.min(prev + 1, totalSteps));
    }
  };
  
  const prevStep = () => {
    if (step === 4 && skipSelection) {
      setStep(1);
    } else {
      setStep(prev => Math.max(prev - 1, 1));
    }
  };

  const handleFinalSubmit = async () => {
    if (!form.email || !form.name) {
      toast({ variant: "destructive", title: "Missing Information", description: "Contact details are required." });
      setStep(1);
      return;
    }

    setIsProcessing(true);
    try {
      const result = await stabilizeBooking({
        ...form,
        selectedCurrency,
        status: 'SUBMITTED',
        title: `Service Request: ${form.company || form.name}`
      });

      if (result.success) {
        localStorage.removeItem(STORAGE_KEY);
        if (result.checkoutUrl) {
          window.location.href = result.checkoutUrl;
        } else {
          toast({ title: "Request Sent", description: `Project request ${result.displayId} has been sent successfully.` });
          if (onClose) onClose();
          router.push('/');
        }
      } else {
        toast({ variant: "destructive", title: "Error", description: result.error || "Unable to send request." });
      }
    } catch (err: any) {
      toast({ variant: "destructive", title: "System Error", description: err.message });
    } finally {
      setIsProcessing(false);
    }
  };

  const selectedPackage = packages.find((p: any) => p.id === form.packageId);

  return (
    <div className={cn("flex flex-col h-full", isModal ? "" : "max-w-4xl mx-auto space-y-8 md:space-y-12")}>
      {!isModal && (
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 md:gap-8">
          <div className="space-y-2 text-center md:text-left">
            <Badge variant="default" className="bg-primary/10 text-primary border-primary/20 px-4 py-1">
              Step {step} of {totalSteps}
            </Badge>
            <h1 className="text-3xl md:text-6xl font-black tracking-tighter text-gradient leading-none">
              Project Setup
            </h1>
            <p className="text-muted-foreground font-medium uppercase tracking-[0.2em] text-[8px] md:text-[10px]">
              New Project Request Form
            </p>
          </div>
          <div className="flex items-center gap-4">
             <div className="text-right hidden sm:block">
               <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Progress</p>
               <p className="text-xl md:text-2xl font-black text-primary">{Math.round(progress)}%</p>
             </div>
             <div className="w-12 h-12 md:w-16 md:h-16 rounded-full border-4 border-primary/10 flex items-center justify-center p-1 shrink-0">
                <div className="w-full h-full rounded-full border-4 border-primary" style={{ clipPath: `inset(${100 - progress}% 0 0 0)` }} />
             </div>
          </div>
        </div>
      )}

      {isModal && (
        <div className="flex items-center justify-between mb-8">
          <div>
            <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 uppercase font-black text-[9px] mb-2">Step {step} of {totalSteps}</Badge>
            <h2 className="text-3xl font-black tracking-tight leading-none">New Project Request</h2>
          </div>
          {selectedPackage && (
            <div className="text-right">
              <p className="text-[9px] font-black uppercase text-muted-foreground mb-1">Plan</p>
              <Badge variant="default" className="font-black">{selectedPackage.title}</Badge>
            </div>
          )}
        </div>
      )}

      {!isModal && <Progress value={progress} className="h-1 md:h-1.5 bg-secondary/20" />}

      <div className={cn("flex-1 flex flex-col justify-center", isModal ? "min-h-[400px]" : "min-h-[450px]")}>
        {/* Step 1: Contact Info */}
        {step === 1 && (
          <div className="space-y-6 md:space-y-8 animate-fade-in-up">
            <div className="space-y-2 md:space-y-4">
              <h3 className="text-2xl md:text-3xl font-black tracking-tight flex items-center gap-3">
                <Briefcase className="w-6 h-6 md:w-8 md:h-8 text-primary" /> Contact Information
              </h3>
              <p className="text-muted-foreground text-base md:text-lg font-medium leading-tight">Please enter your contact details.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              <div className="space-y-1.5">
                <label className="text-[9px] md:text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Full Name</label>
                <Input placeholder="John Doe" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="h-11 md:h-12 rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[9px] md:text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Email Address</label>
                <Input type="email" placeholder="john@company.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="h-11 md:h-12 rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[9px] md:text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Company Name</label>
                <Input placeholder="Acme Corp" value={form.company} onChange={e => setForm({...form, company: e.target.value})} className="h-11 md:h-12 rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[9px] md:text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Phone Number</label>
                <Input placeholder="+1 (000) 000-0000" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="h-11 md:h-12 rounded-xl" />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Service Selection */}
        {step === 2 && !skipSelection && (
          <div className="space-y-6 md:space-y-8 animate-fade-in-up">
            <div className="space-y-2 md:space-y-4">
              <h3 className="text-2xl md:text-3xl font-black tracking-tight flex items-center gap-3">
                <Layers className="w-6 h-6 md:w-8 md:h-8 text-primary" /> Select a Service
              </h3>
              <p className="text-muted-foreground text-base md:text-lg font-medium leading-tight">Select the service you need for your project.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
              {loadingServices ? (
                <div className="col-span-full py-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
              ) : (
                services.map((s: any) => (
                  <div 
                    key={s.id}
                    onClick={() => setForm({...form, serviceId: s.id})}
                    className={cn(
                      "p-4 md:p-6 rounded-2xl md:rounded-[2rem] border-2 cursor-pointer transition-all duration-300",
                      form.serviceId === s.id ? "bg-primary text-primary-foreground border-primary shadow-xl" : "bg-secondary/10 border-transparent hover:border-primary/20"
                    )}
                  >
                    <h4 className="font-black text-lg md:text-xl mb-1">{s.title}</h4>
                    <p className={cn("text-[10px] md:text-xs font-medium line-clamp-2", form.serviceId === s.id ? "opacity-80" : "text-muted-foreground")}>{s.description}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Step 3: Package Plan */}
        {step === 3 && !skipSelection && (
          <div className="space-y-6 md:space-y-8 animate-fade-in-up">
            <div className="space-y-2 md:space-y-4">
              <h3 className="text-2xl md:text-3xl font-black tracking-tight flex items-center gap-3">
                <CreditCard className="w-6 h-6 md:w-8 md:h-8 text-primary" /> Pricing Package
              </h3>
              <p className="text-muted-foreground text-base md:text-lg font-medium leading-tight">Select a plan that fits your business needs.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
              {loadingPackages ? (
                <div className="col-span-full py-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
              ) : (
                packages.map((p: any) => (
                  <div 
                    key={p.id}
                    onClick={() => setForm({...form, packageId: p.id})}
                    className={cn(
                      "p-5 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] border-2 cursor-pointer transition-all duration-500 flex flex-col",
                      form.packageId === p.id ? "bg-primary text-primary-foreground border-primary shadow-2xl" : "bg-secondary/10 border-transparent hover:bg-primary/5"
                    )}
                  >
                    <div className="flex justify-between items-start mb-3 md:mb-4">
                      <h4 className="font-black text-xl md:text-2xl tracking-tight">{p.title}</h4>
                      <span className={cn("text-lg md:text-xl font-black", form.packageId === p.id ? "text-white" : "text-primary")}>
                        ${p.metadata?.basePrice || 'Custom'}
                      </span>
                    </div>
                    <p className={cn("text-[10px] md:text-xs font-medium line-clamp-2 mb-4 md:mb-6", form.packageId === p.id ? "opacity-70" : "text-muted-foreground")}>{p.description}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Details Phase (Steps 4-13) */}
        {step >= 4 && step <= 13 && (
          <div className="space-y-6 md:space-y-8 animate-fade-in-up text-center">
             <div className="w-20 h-20 bg-secondary/10 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                <Target className="w-10 h-10 text-muted-foreground/40" />
             </div>
             <div className="space-y-2">
                <h3 className="text-2xl font-black tracking-tight">Step {step}: Project Details</h3>
                <p className="text-muted-foreground text-sm font-medium">Please wait while we prepare the next step...</p>
             </div>
             <div className="flex justify-center pt-8">
                <Button variant="ghost" onClick={nextStep} className="text-[10px] font-black uppercase tracking-widest border border-border/50 rounded-xl px-10">Skip this section</Button>
             </div>
          </div>
        )}

        {/* Step 14: Confirm Request */}
        {step === 14 && (
          <div className="space-y-6 md:space-y-8 animate-fade-in-up text-center">
            <div className="w-20 h-20 md:w-24 md:h-24 bg-primary/10 rounded-[2rem] md:rounded-[2.5rem] flex items-center justify-center mx-auto mb-4 md:mb-8 border border-primary/20">
              <Shield className="w-10 h-10 md:w-12 md:h-12 text-primary" />
            </div>
            <div className="space-y-4 md:space-y-6">
              <h3 className="text-3xl md:text-5xl font-black tracking-tight">Review & Confirm</h3>
              <p className="text-muted-foreground text-base md:text-xl font-medium max-w-lg mx-auto leading-relaxed">
                Review your project details below. Clicking finalize will send your request to our team for review.
              </p>
            </div>
            
            <div className="flex items-center justify-center space-x-3 p-6 bg-primary/5 rounded-[2rem] border border-primary/20 max-w-md mx-auto mt-8">
               <Checkbox id="pay-priority" checked={form.advancePayment} onCheckedChange={(c) => setForm({...form, advancePayment: c === true})} />
               <label htmlFor="pay-priority" className="text-[10px] font-black uppercase tracking-widest text-primary cursor-pointer">
                  Pay Deposit Now ({selectedCurrency})
               </label>
            </div>
          </div>
        )}
      </div>

      <div className={cn("pt-10 border-t border-border/10 flex flex-col sm:flex-row justify-between items-center gap-4", isModal ? "bg-transparent" : "bg-secondary/5 p-6 md:p-10")}>
        <div className="flex gap-2 md:gap-4 w-full sm:w-auto">
          {step > 1 && (
            <Button variant="ghost" onClick={prevStep} className="flex-1 sm:flex-none gap-2 px-6 md:px-8 rounded-xl font-black uppercase text-[10px] tracking-widest h-12">
              <ChevronLeft className="w-4 h-4" /> Back
            </Button>
          )}
          {!isModal && (
            <Button variant="outline" onClick={() => toast({ title: "Draft Saved" })} className="flex-1 sm:flex-none gap-2 px-6 md:px-8 rounded-xl font-black uppercase text-[10px] tracking-widest h-12 border-border/50">
              <Save className="w-4 h-4" /> Save Draft
            </Button>
          )}
        </div>

        <div className="w-full sm:w-auto flex gap-4">
          {step < totalSteps ? (
            <Button onClick={nextStep} className="w-full sm:w-auto gap-2 px-10 md:px-12 h-14 rounded-xl font-black uppercase text-xs tracking-widest shadow-2xl">
              Next Step <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button onClick={handleFinalSubmit} disabled={isProcessing} className="w-full sm:w-auto gap-2 px-12 md:px-16 h-14 rounded-xl font-black uppercase text-xs tracking-widest shadow-2xl bg-primary">
              {isProcessing ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Zap className="w-5 h-5 mr-2" />}
              Finalize Request
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
