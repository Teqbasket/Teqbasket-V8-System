'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  CheckCircle2, 
  ChevronRight, 
  ChevronLeft, 
  Loader2, 
  Briefcase, 
  CreditCard, 
  Target,
  Layers,
  Save,
  Zap,
  User,
  ShieldCheck,
  Mail,
  Phone,
  Building2,
  AlertCircle,
  Globe,
  ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useToast } from '@/hooks/use-toast';
import { saveBookingRequest } from '@/app/actions/booking';
import { orderBy, where } from 'firebase/firestore';
import { useCurrency } from '@/components/currency-context';

const STORAGE_KEY = 'apn_booking_draft';

interface BookingWizardProps {
  initialPackageId?: string;
  isModal?: boolean;
  onClose?: () => void;
}

/**
 * APN Project Initiation Wizard - STABILIZED v2.2
 * 
 * Clinical 4-step orchestration mesh for high-fidelity project intake.
 * Fixed ReferenceErrors and rendering anomalies by synchronizing all primitive imports.
 */
export function BookingWizard({ initialPackageId, isModal = false, onClose }: BookingWizardProps) {
  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { selectedCurrency } = useCurrency();

  // 1. Registry Discovery Mesh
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

  // 2. Draft Persistence Mesh
  useEffect(() => {
    const draft = localStorage.getItem(STORAGE_KEY);
    if (draft && !initialPackageId) {
      try {
        setForm((prev: any) => ({ ...prev, ...JSON.parse(draft) }));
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

  const totalSteps = 4;
  const progress = (step / totalSteps) * 100;

  // 3. Validation Logic Nodes
  const isStep1Valid = !!(form.name.trim() && form.email.trim() && form.company.trim());
  const isStep2Valid = !!form.serviceId;
  const isStep3Valid = !!form.packageId;

  const nextStep = () => {
    if (step === 1 && !isStep1Valid) {
      toast({ variant: "destructive", title: "Incomplete Identity Node", description: "Mandatory fields: Name, Email, and Company." });
      return;
    }
    if (step === 2 && !isStep2Valid) {
      toast({ variant: "destructive", title: "Service Required", description: "Select a technical delivery module to continue." });
      return;
    }
    if (step === 3 && !isStep3Valid) {
      toast({ variant: "destructive", title: "Package Required", description: "Select an investment tier to finalize." });
      return;
    }
    setStep(prev => Math.min(prev + 1, totalSteps));
  };
  
  const prevStep = () => setStep(prev => Math.max(prev - 1, 1));

  const handleFinalSubmit = async () => {
    setIsProcessing(true);
    try {
      const result = await saveBookingRequest({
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
          toast({ title: "Mission Initialized", description: `Project request ${result.displayId} synchronized.` });
          if (onClose) onClose();
          router.push('/');
        }
      } else {
        toast({ variant: "destructive", title: "Error", description: result.error || "Registry synchronization failure." });
      }
    } catch (err: any) {
      toast({ variant: "destructive", title: "Kernel Panic", description: err.message });
    } finally {
      setIsProcessing(false);
    }
  };

  const selectedPackage = packages.find((p: any) => p.id === form.packageId);
  const selectedService = services.find((s: any) => s.id === form.serviceId);

  return (
    <div className={cn("flex flex-col h-full", isModal ? "" : "max-w-4xl mx-auto space-y-8 md:space-y-12")}>
      
      {/* Header Context Mesh */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 md:gap-8 shrink-0">
        <div className="space-y-2 text-center md:text-left">
          <Badge variant="default" className="bg-primary/10 text-primary border-primary/20 px-4 py-1">
            Stage {step} of {totalSteps}
          </Badge>
          <h1 className="text-3xl md:text-5xl font-black tracking-tighter text-gradient leading-none font-headline uppercase">
            {step === 1 ? 'Identity' : step === 2 ? 'Discovery' : step === 3 ? 'Capital' : 'Resolution'}
          </h1>
          <p className="text-muted-foreground font-black uppercase tracking-[0.3em] text-[8px] md:text-[9px]">
            {step === 1 ? 'Personnel & Business Mapping' : step === 2 ? 'Technical Protocol Selection' : step === 3 ? 'Investment Tier Alignment' : 'Final Mission Verification'}
          </p>
        </div>
        <div className="flex items-center gap-4">
           <div className="text-right hidden sm:block">
             <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground opacity-40">Progress</p>
             <p className="text-xl md:text-2xl font-black text-primary leading-none">{Math.round(progress)}%</p>
           </div>
           <div className="w-12 h-12 md:w-16 md:h-16 rounded-full border-4 border-primary/10 flex items-center justify-center p-1 shrink-0">
              <div className="w-full h-full rounded-full border-4 border-primary" style={{ clipPath: `inset(${100 - progress}% 0 0 0)` }} />
           </div>
        </div>
      </div>

      <Progress value={progress} className="h-1.5 bg-secondary/20 shrink-0" />

      {/* Main Orchestration Area */}
      <div className={cn("flex-1 flex flex-col justify-center", isModal ? "min-h-[400px]" : "min-h-[450px]")}>
        {step === 1 && (
          <div className="space-y-10 animate-fade-in-up">
            <div className="space-y-4">
              <h3 className="text-2xl md:text-3xl font-black tracking-tight flex items-center gap-4 uppercase font-headline">
                <Building2 className="w-8 h-8 text-primary" /> Entity Hub
              </h3>
              <p className="text-muted-foreground text-sm md:text-lg font-medium leading-relaxed max-w-2xl">
                Please enter the primary contact and business parameters for this mission.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest ml-1 text-primary">Full Name</Label>
                <div className="relative group">
                   <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                   <Input placeholder="John Doe" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="pl-12 h-12 rounded-xl bg-secondary/10" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest ml-1 text-primary">Corporate Email</Label>
                <div className="relative group">
                   <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                   <Input type="email" placeholder="john@company.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="pl-12 h-12 rounded-xl bg-secondary/10" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest ml-1 text-primary">Company / Organization</Label>
                <div className="relative group">
                   <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                   <Input placeholder="Acme Corp" value={form.company} onChange={e => setForm({...form, company: e.target.value})} className="pl-12 h-12 rounded-xl bg-secondary/10" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest ml-1 text-primary">Phone (Optional)</Label>
                <div className="relative group">
                   <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                   <Input placeholder="+1 (000) 000-0000" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="pl-12 h-12 rounded-xl bg-secondary/10" />
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-10 animate-fade-in-up">
            <div className="space-y-4">
              <h3 className="text-2xl md:text-3xl font-black tracking-tight flex items-center gap-4 uppercase font-headline">
                <Layers className="w-8 h-8 text-primary" /> Technical Discovery
              </h3>
              <p className="text-muted-foreground text-sm md:text-lg font-medium leading-relaxed max-w-2xl">Select the core technical protocol required for your business objectives.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {loadingServices ? (
                <div className="col-span-full py-12 flex flex-col items-center gap-4 opacity-40">
                   <Loader2 className="w-8 h-8 animate-spin text-primary" />
                   <p className="text-[10px] font-black uppercase tracking-widest">Syncing Registry...</p>
                </div>
              ) : services.length === 0 ? (
                <div className="col-span-full p-12 text-center border-2 border-dashed border-border/30 rounded-[2.5rem] space-y-4 opacity-40">
                   <AlertCircle className="w-10 h-10 mx-auto text-primary" />
                   <p className="text-xs font-black uppercase tracking-widest">No service protocols resolved</p>
                </div>
              ) : (
                services.map((s: any) => (
                  <button 
                    key={s.id}
                    onClick={() => setForm({...form, serviceId: s.id})}
                    className={cn(
                      "p-6 rounded-[2rem] border-2 transition-all duration-500 text-left flex flex-col gap-3 group relative overflow-hidden",
                      form.serviceId === s.id 
                        ? "bg-primary text-primary-foreground border-primary shadow-[0_20px_50px_rgba(var(--primary),0.2)]" 
                        : "bg-secondary/10 border-transparent hover:border-primary/20 hover:bg-background"
                    )}
                  >
                    <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border transition-all", form.serviceId === s.id ? "bg-white/20 border-white/20" : "bg-primary/5 border-primary/10 text-primary")}>
                       <Zap className="w-5 h-5" />
                    </div>
                    <h4 className="font-black text-xl uppercase tracking-tight leading-none">{s.title}</h4>
                    <p className={cn("text-[10px] md:text-xs font-medium leading-relaxed line-clamp-2", form.serviceId === s.id ? "text-primary-foreground/80" : "text-muted-foreground")}>{s.description}</p>
                    {form.serviceId === s.id && <CheckCircle2 className="absolute top-4 right-4 w-5 h-5 text-white" />}
                  </button>
                ))
              )}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-10 animate-fade-in-up">
            <div className="space-y-4">
              <h3 className="text-2xl md:text-3xl font-black tracking-tight flex items-center gap-4 uppercase font-headline">
                <CreditCard className="w-8 h-8 text-primary" /> Investment Tier
              </h3>
              <p className="text-muted-foreground text-sm md:text-lg font-medium leading-relaxed max-w-2xl">Select a strategic tier aligned with your capital allocation.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {loadingPackages ? (
                <div className="col-span-full py-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
              ) : packages.length === 0 ? (
                <div className="col-span-full p-12 text-center border-2 border-dashed border-border/30 rounded-[2.5rem] space-y-4 opacity-40">
                   <AlertCircle className="w-10 h-10 mx-auto text-primary" />
                   <p className="text-xs font-black uppercase tracking-widest">No capital nodes resolved</p>
                </div>
              ) : (
                packages.map((p: any) => (
                  <button 
                    key={p.id}
                    onClick={() => setForm({...form, packageId: p.id})}
                    className={cn(
                      "p-8 rounded-[2.5rem] border-2 transition-all duration-700 flex flex-col text-left group relative",
                      form.packageId === p.id 
                        ? "bg-primary text-primary-foreground border-primary shadow-2xl" 
                        : "bg-secondary/10 border-transparent hover:bg-primary/5 hover:border-primary/20"
                    )}
                  >
                    <div className="flex justify-between items-start mb-6">
                      <h4 className="font-black text-2xl uppercase tracking-tighter">{p.title}</h4>
                      <Badge variant={form.packageId === p.id ? 'secondary' : 'default'} className="font-black px-4 py-1.5 rounded-full">
                        ${p.metadata?.basePrice || 'Custom'}
                      </Badge>
                    </div>
                    <p className={cn("text-[11px] font-medium leading-relaxed opacity-70 mb-8", form.packageId === p.id ? "text-white" : "text-muted-foreground")}>{p.description}</p>
                    <div className="mt-auto pt-6 border-t border-white/10 flex items-center gap-2 group-hover:gap-4 transition-all">
                       <span className="text-[9px] font-black uppercase tracking-widest">Select Plan</span>
                       <ChevronRight className="w-4 h-4 opacity-40 group-hover:opacity-100" />
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-12 animate-fade-in-up text-center max-w-2xl mx-auto">
            <div className="space-y-6">
               <div className="w-24 h-24 bg-primary/10 rounded-[3rem] flex items-center justify-center mx-auto border border-primary/20 shadow-inner">
                 <ShieldCheck className="w-12 h-12 text-primary" />
               </div>
               <div className="space-y-2">
                 <h3 className="text-3xl md:text-5xl font-black tracking-tighter uppercase font-headline leading-none">Mission Finalization</h3>
                 <p className="text-muted-foreground text-sm md:text-lg font-medium leading-relaxed opacity-80">
                   Confirm your parameters below. Clicking finalize will stabilize your project node in the registry for executive review.
                 </p>
               </div>
            </div>
            
            <Card className="border-none bg-secondary/10 p-8 rounded-[2.5rem] grid grid-cols-2 gap-8 text-left">
               <div className="space-y-1">
                  <p className="text-[9px] font-black uppercase tracking-widest opacity-40">Entity</p>
                  <p className="font-bold text-sm truncate">{form.company}</p>
               </div>
               <div className="space-y-1 text-right">
                  <p className="text-[9px] font-black uppercase tracking-widest opacity-40">Liaison</p>
                  <p className="font-bold text-sm truncate">{form.name}</p>
               </div>
               <div className="space-y-1">
                  <p className="text-[9px] font-black uppercase tracking-widest opacity-40">Service</p>
                  <p className="font-bold text-sm truncate">{selectedService?.title || 'Custom Protocol'}</p>
               </div>
               <div className="space-y-1 text-right">
                  <p className="text-[9px] font-black uppercase tracking-widest opacity-40">Investment</p>
                  <p className="font-black text-sm text-primary">{selectedPackage?.title} (${selectedPackage?.metadata?.basePrice})</p>
               </div>
            </Card>

            <div className="flex items-center justify-center space-x-3 p-6 bg-primary/5 rounded-[2.5rem] border border-primary/20 hover:border-primary/40 transition-all cursor-pointer" onClick={() => setForm((f: any) => ({...f, advancePayment: !f.advancePayment}))}>
               <Checkbox id="pay-priority" checked={form.advancePayment} onCheckedChange={(c) => setForm((f: any) => ({...f, advancePayment: c === true}))} />
               <label htmlFor="pay-priority" className="text-[10px] font-black uppercase tracking-[0.2em] text-primary cursor-pointer select-none">
                  Settle Priority Deposit Now ({selectedCurrency})
               </label>
            </div>
          </div>
        )}
      </div>

      {/* Footer Navigation Ribbon */}
      <div className={cn("pt-10 border-t border-border/10 flex flex-col sm:flex-row justify-between items-center gap-6 shrink-0", isModal ? "bg-transparent" : "bg-secondary/5 p-6 md:p-10 rounded-[3rem]")}>
        <div className="flex gap-4 w-full sm:w-auto">
          {step > 1 && (
            <Button variant="ghost" onClick={prevStep} className="flex-1 sm:flex-none gap-2 px-8 rounded-xl font-black uppercase text-[10px] tracking-widest h-12 transition-all">
              <ChevronLeft className="w-4 h-4" /> Back
            </Button>
          )}
          {!isModal && (
            <Button variant="outline" onClick={() => toast({ title: "Draft Saved", description: "Node archived in local storage." })} className="flex-1 sm:flex-none gap-2 px-8 rounded-xl font-black uppercase text-[10px] tracking-widest h-12 border-border/50">
              <Save className="w-4 h-4" /> Save Draft
            </Button>
          )}
        </div>

        <div className="w-full sm:w-auto flex gap-4">
          {step < totalSteps ? (
            <Button 
              onClick={nextStep} 
              className={cn(
                "w-full sm:w-auto gap-4 px-12 md:px-16 h-14 rounded-2xl font-black uppercase text-xs tracking-widest shadow-2xl transition-all",
                ((step === 1 && !isStep1Valid) || (step === 2 && !isStep2Valid) || (step === 3 && !isStep3Valid)) && "opacity-50 grayscale"
              )}
            >
              Continue Mission <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button onClick={handleFinalSubmit} disabled={isProcessing} className="w-full sm:w-auto gap-4 px-12 md:px-20 h-14 rounded-2xl font-black uppercase text-xs tracking-widest shadow-3xl bg-primary text-white">
              {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5 fill-current" />}
              Finalize Initialization
            </Button>
          )}
        </div>
      </div>

      <div className="pt-8 text-center opacity-30 select-none hidden md:block">
         <p className="text-[8px] font-black uppercase tracking-[0.6em] text-muted-foreground">
           APN-ORCHESTRATOR • ZERO-TRUST INTAKE • ENCRYPTED PROJECTION
         </p>
      </div>
    </div>
  );
}