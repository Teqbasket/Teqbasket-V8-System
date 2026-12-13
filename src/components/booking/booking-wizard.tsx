'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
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
  ArrowRight,
  ClipboardList,
  Palette,
  Link as LinkIcon,
  Upload,
  Clock,
  Eye,
  Box,
  FileText,
  MousePointer2,
  Check,
  Search,
  Layout,
  Headset,
  Lock,
  PlusCircle,
  Smartphone,
  BarChart3,
  Monitor,
  LayoutGrid,
  Cloud,
  ShoppingCart,
  RefreshCcw,
  RotateCcw,
  Megaphone,
  Cpu,
  MessageSquare,
  Code,
  Binary,
  ImageIcon,
  X,
  Rocket,
  ShieldAlert,
  Puzzle,
  DollarSign,
  FileCheck,
  Info,
  FileSearch,
  UserCheck,
  ExternalLink,
  File as FileIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useToast } from '@/hooks/use-toast';
import { saveBookingRequest } from '@/app/actions/booking';
import { propagateMediaToRemote } from '@/app/actions/media-ops';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { orderBy, where } from 'firebase/firestore';
import { useCurrency } from '@/components/currency-context';
import { useUser } from '@/hooks/use-user';
import { EmptyState } from '@/components/shared/empty-state';

/**
 * APN Booking Wizard - STABILIZED v11.1
 * 
 * Technical Discovery Protocol for mission initiation.
 * FIXED: Resolved icon hallucinations (FileCheck2 -> FileCheck, FileSearch2 -> FileSearch).
 */

const ICON_MAP: Record<string, any> = {
  Globe, Smartphone, BarChart3, Monitor, LayoutGrid, Cloud, ShoppingCart, 
  Palette, Search, RefreshCcw, ShieldCheck, Megaphone, Cpu, Layers, 
  MessageSquare, FileText, Zap, Target, Code, Binary, Briefcase, 
  Box, ClipboardList, FileCheck, Layout, Headset, Lock, PlusCircle, 
  Rocket, ShieldAlert, Puzzle, FileSearch, UserCheck
};

const STORAGE_KEY = 'apn_booking_draft_v6';

interface BookingWizardProps {
  initialPackageId?: string;
  isModal?: boolean;
  onClose?: () => void;
}

export function BookingWizard({ initialPackageId, isModal = false, onClose }: BookingWizardProps) {
  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState<string | boolean>(false);
  const router = useRouter();
  const { user } = useUser();
  const { toast } = useToast();
  const { selectedCurrency } = useCurrency();
  
  const artifactInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const { data: services, loading: loadingServices, error: errorServices } = useQueryMesh<any>('managed_content', [
    where('category', '==', 'SERVICE'),
    where('isDeleted', '==', false),
    where('status', '==', 'published'),
    orderBy('displayOrder', 'asc')
  ]);
  
  const { data: packages, loading: loadingPackages, error: errorPackages } = useQueryMesh<any>('managed_content', [
    where('category', '==', 'PACKAGES'),
    where('isDeleted', '==', false),
    where('status', '==', 'published'),
    orderBy('displayOrder', 'asc')
  ]);

  const { data: addOns, loading: loadingAddOns } = useQueryMesh<any>('managed_content', [
    where('category', '==', 'ADDON'),
    where('isDeleted', '==', false),
    where('status', '==', 'published'),
    orderBy('displayOrder', 'asc')
  ]);

  const [form, setForm] = useState<any>({
    name: '', email: '', company: '', phone: '',
    serviceId: '', packageId: initialPackageId || '',
    billingCycle: 'monthly',
    selectedAddOnIds: [] as string[],
    existingWebsite: '', brandingStatus: 'ready', logo: '',
    requirements: '', budget: '', timeline: 'normal',
    referenceLinks: '', fileUrls: [], 
    advancePayment: false,
    consent: {
      agreement: false,
      privacy: false,
      terms: false,
      cookies: false
    }
  });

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

  const totalSteps = 8;
  const progress = (step / totalSteps) * 100;

  const canProgress = () => {
    switch(step) {
      case 1: return !!(form.name.trim() && form.email.trim() && form.company.trim());
      case 2: return !!form.serviceId;
      case 3: return !!form.packageId;
      case 6: return !!form.requirements.trim() && !!form.budget;
      case 8: return form.consent.agreement && form.consent.privacy && form.consent.terms && form.consent.cookies;
      default: return true;
    }
  };

  const nextStep = () => {
    if (!canProgress()) {
      toast({ 
        variant: "destructive", 
        title: "Validation Sentinel", 
        description: "Please satisfy all mandatory registry nodes before progressing." 
      });
      return;
    }
    setStep(prev => Math.min(prev + 1, totalSteps));
  };
  
  const prevStep = () => setStep(prev => Math.max(prev - 1, 1));

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    
    if (file.size > 20 * 1024 * 1024) {
      toast({ variant: "destructive", title: "File too large", description: "Logo must be under 20MB." });
      return;
    }

    setIsProcessing('logo_upload');
    const formData = new FormData();
    formData.append('file', file);

    try {
      const result = await propagateMediaToRemote(formData, 'BRANDING');
      if (result.success && result.url) {
        setForm((prev: any) => ({ ...prev, logo: result.url }));
        toast({ title: "Logo Stabilized", description: "Identity visual node updated." });
      } else {
        throw new Error(result.error);
      }
    } catch (err: any) {
      toast({ variant: "destructive", title: "Upload Failed", description: err.message });
    } finally {
      setIsProcessing(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleArtifactUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !user) return;

    setIsProcessing('artifact_upload');
    setUploadProgress(1);

    const uploadedItems = [...(form.fileUrls || [])];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (file.size > 20 * 1024 * 1024) {
          toast({ variant: "destructive", title: "Scale Violation", description: `${file.name} exceeds 20MB.` });
          continue;
        }

        const formData = new FormData();
        formData.append('file', file);
        
        const result = await propagateMediaToRemote(formData, 'MEDIA');
        if (result.success && result.url) {
          uploadedItems.push({ name: file.name, url: result.url, size: file.size });
        }
      }
      setForm((prev: any) => ({ ...prev, fileUrls: uploadedItems }));
      toast({ title: "Artifacts Stabilized", description: "Binary nodes synchronized with registry." });
    } catch (err: any) {
      toast({ variant: 'destructive', title: 'Propagation Failed', description: err.message });
    } finally {
      setIsProcessing(false);
      setUploadProgress(0);
      if (artifactInputRef.current) artifactInputRef.current.value = '';
    }
  };

  const handleFinalSubmit = async () => {
    if (!canProgress()) return;
    setIsProcessing(true);
    try {
      const result = await saveBookingRequest({
        ...form,
        selectedCurrency,
        status: 'SUBMITTED',
      });

      if (result.success) {
        localStorage.removeItem(STORAGE_KEY);
        if (result.checkoutUrl) {
          window.location.href = result.checkoutUrl;
        } else {
          toast({ title: "Mission Synchronized", description: "Project discovery mission initialized." });
          router.push(`/bookings/success?id=${result.displayId}`);
          if (onClose) onClose();
        }
      } else {
        toast({ variant: "destructive", title: "Sync Failed", description: result.error });
      }
    } catch (err: any) {
      toast({ variant: "destructive", title: "Critical Anomaly", description: err.message });
    } finally {
      setIsProcessing(false);
    }
  };

  const selectedPackage = packages.find((p: any) => p.id === form.packageId);
  const selectedService = services.find((s: any) => s.id === form.serviceId);

  const availableAddOns = useMemo(() => {
    if (!selectedPackage?.metadata?.availableAddOnIds) return [];
    return addOns.filter(a => selectedPackage.metadata.availableAddOnIds.includes(a.id));
  }, [addOns, selectedPackage]);

  const selectedAddOns = useMemo(() => {
    return addOns.filter(a => form.selectedAddOnIds?.includes(a.id));
  }, [addOns, form.selectedAddOnIds]);

  const toggleAddOn = (id: string) => {
    setForm((prev: any) => {
      const current = prev.selectedAddOnIds || [];
      const updated = current.includes(id) 
        ? current.filter((a: string) => a !== id)
        : [...current, id];
      return { ...prev, selectedAddOnIds: updated };
    });
  };

  const financialSummary = useMemo(() => {
    // Resolve base price based on selected billing cycle
    const priceNode = form.billingCycle === 'monthly' 
      ? (selectedPackage?.metadata?.monthlyPrice || selectedPackage?.metadata?.basePrice) 
      : (selectedPackage?.metadata?.yearlyPrice || 'Custom');

    const base = priceNode === 'Custom' ? 0 : parseFloat(priceNode?.toString() || '0') || 0;
    
    const addOnsTotal = selectedAddOns.reduce((acc, curr) => {
       const override = selectedPackage?.metadata?.addOnPriceOverrides?.[curr.id];
       const finalPrice = override ? parseFloat(override.toString()) : (parseFloat(curr.metadata?.basePrice?.toString() || '0') || 0);
       return acc + finalPrice;
    }, 0);

    const subtotal = base + addOnsTotal;
    const taxRate = 13; 
    const tax = subtotal * (taxRate / 100);
    const total = subtotal + tax;
    const deposit = Math.min(500, total); 

    return { base, addOnsTotal, subtotal, tax, total, deposit, isCustom: priceNode === 'Custom' };
  }, [selectedPackage, selectedAddOns, form.billingCycle]);

  const STEP_TITLES = [
    { label: 'Identity', icon: User, desc: 'Personnel mapping' },
    { label: 'Module', icon: Zap, desc: 'Technical protocol' },
    { label: 'Tier', icon: CreditCard, desc: 'Capital alignment' },
    { label: 'Enhancements', icon: PlusCircle, desc: 'Add-ons' },
    { label: 'Presence', icon: Globe, desc: 'Existing mesh' },
    { label: 'Mission', icon: Target, desc: 'Parameters' },
    { label: 'Artifacts', icon: LinkIcon, desc: 'References' },
    { label: 'Audit', icon: Eye, desc: 'Review' }
  ];

  return (
    <div className={cn("flex flex-col h-full", isModal ? "" : "max-w-5xl mx-auto space-y-12")}>
      <header className="flex flex-col md:flex-row justify-between items-center gap-8 shrink-0">
        <div className="space-y-3 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-4">
             <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                {React.createElement(STEP_TITLES[step-1].icon, { className: "w-6 h-6 text-primary" })}
             </div>
             <div>
                <Badge variant="outline" className="border-primary/20 text-primary font-black uppercase tracking-widest text-[9px] mb-1">Step 0{step} of 0{totalSteps}</Badge>
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tighter text-gradient leading-none font-headline uppercase">{STEP_TITLES[step-1].label}</h1>
             </div>
          </div>
        </div>
        
        <div className="w-full md:w-64 space-y-3">
           <div className="flex justify-between items-end"><span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest opacity-60">Discovery Path</span><span className="text-xl font-black text-primary">{Math.round(progress)}%</span></div>
           <Progress value={progress} className="h-1.5 bg-secondary/30 shadow-inner" />
        </div>
      </header>

      <div className={cn("flex-1 py-10", isModal ? "min-h-[450px]" : "min-h-[500px]")}>
        {step === 1 && (
          <div className="space-y-10 animate-fade-in-up">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Full Name</Label>
                <div className="relative group">
                   <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                   <Input placeholder="Registry Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="pl-12 h-14 rounded-2xl bg-secondary/10" />
                </div>
              </div>
              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Corporate Email</Label>
                <div className="relative group">
                   <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                   <Input type="email" placeholder="officer@entity.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="pl-12 h-14 rounded-2xl bg-secondary/10" />
                </div>
              </div>
              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Entity Hub (Company)</Label>
                <div className="relative group">
                   <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                   <Input placeholder="Business Name" value={form.company} onChange={e => setForm({...form, company: e.target.value})} className="pl-12 h-14 rounded-2xl bg-secondary/10" />
                </div>
              </div>
              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Phone Protocol</Label>
                <div className="relative group">
                   <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                   <Input placeholder="+1 (000) 000-0000" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="pl-12 h-14 rounded-2xl bg-secondary/10" />
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-8 animate-fade-in-up">
            {loadingServices ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4 opacity-40">
                <Loader2 className="w-12 h-12 animate-spin text-primary" />
                <p className="text-[10px] font-black uppercase tracking-widest">Syncing Technical Modules...</p>
              </div>
            ) : errorServices ? (
              <div className="py-12 text-center space-y-6">
                <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
                <div className="space-y-2">
                   <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Synchronization Failure</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {services.map((s: any) => {
                  const IconComp = ICON_MAP[s.icon] || Zap;
                  return (
                    <button 
                      key={s.id}
                      onClick={() => setForm({...form, serviceId: s.id})}
                      className={cn(
                        "p-8 !rounded-lg border-2 transition-all duration-700 text-left flex flex-col gap-4 group relative overflow-hidden",
                        form.serviceId === s.id 
                          ? "bg-primary text-primary-foreground border-primary shadow-3xl" 
                          : "bg-secondary/10 border-transparent hover:border-primary/20 hover:bg-background shadow-xl"
                      )}
                    >
                      <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center border transition-all", form.serviceId === s.id ? "bg-white/20 border-white/20" : "bg-primary/5 border-primary/10 text-primary")}>
                         <IconComp className="w-6 h-6" />
                      </div>
                      <h4 className="font-black text-2xl uppercase tracking-tighter leading-none">{s.title}</h4>
                      <p className={cn("text-xs font-medium leading-relaxed opacity-70", form.serviceId === s.id ? "text-white" : "")}>{s.description}</p>
                      {form.serviceId === s.id && <CheckCircle2 className="absolute top-6 right-6 w-6 h-6 text-white" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-10 animate-fade-in-up">
            {/* Billing Cycle Selector - Synchronized with Pricing Page */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-1 text-center md:text-left">
                <h3 className="text-xl font-black uppercase tracking-tight">Investment Tier</h3>
                <p className="text-xs font-medium text-muted-foreground">Select the technical scale that aligns with your objectives.</p>
              </div>
              <div className="bg-secondary/30 p-1.5 rounded-2xl border border-border/50 flex items-center gap-1.5 shadow-inner">
                <button 
                  onClick={() => setForm({...form, billingCycle: 'monthly'})} 
                  className={cn("px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all", form.billingCycle === 'monthly' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/50")}
                >
                  Monthly
                </button>
                <button 
                  onClick={() => setForm({...form, billingCycle: 'yearly'})} 
                  className={cn("px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all", form.billingCycle === 'yearly' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/50")}
                >
                  Yearly
                </button>
                <Badge variant="success" className="ml-4 text-[7px] font-black py-1 px-3">Save up to 20%</Badge>
              </div>
            </div>

            {loadingPackages ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4 opacity-40">
                <Loader2 className="w-12 h-12 animate-spin text-primary" />
                <p className="text-[10px] font-black uppercase tracking-widest">Syncing Investment Tiers...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 items-stretch gap-3 min-[520px]:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4 xl:gap-5">
                {packages.map((p: any) => {
                  const priceNode = form.billingCycle === 'monthly'
                    ? (p.metadata?.monthlyPrice || p.metadata?.basePrice || 'Custom')
                    : (p.metadata?.yearlyPrice || 'Custom');
                  const isSelected = form.packageId === p.id;

                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setForm((prev: any) => ({ ...prev, packageId: p.id }))}
                      className={cn(
                        "group relative flex min-h-[190px] w-full min-w-0 flex-col !rounded-lg border p-4 text-left shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:min-h-[205px] sm:p-5 lg:min-h-[215px] lg:p-5",
                        isSelected
                          ? "z-10 border-primary bg-primary text-primary-foreground shadow-lg"
                          : "border-border/60 bg-card hover:border-primary/40"
                      )}
                    >
                      <div className="mb-3 space-y-2 sm:mb-4">
                        <h4 className={cn(
                          "break-normal pr-6 text-base font-black uppercase leading-tight tracking-tight sm:text-lg lg:text-xl",
                          isSelected ? "text-white" : "text-foreground"
                        )}>
                          {p.title}
                        </h4>
                        <Badge
                          variant={isSelected ? 'secondary' : 'default'}
                          className="max-w-full px-2.5 py-1 text-[10px] font-black sm:px-3 sm:text-xs"
                        >
                          {priceNode !== 'Custom' && '$'}{priceNode}
                        </Badge>
                      </div>
                      <p className={cn(
                        "line-clamp-3 text-[10px] font-medium leading-relaxed opacity-75 sm:text-[11px]",
                        isSelected ? "text-white" : "text-muted-foreground"
                      )}>
                        {p.description}
                      </p>
                      {isSelected && (
                        <CheckCircle2 className="absolute right-3 top-3 h-5 w-5 text-white sm:right-4 sm:top-4 sm:h-5 sm:w-5" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {step === 4 && (
          <div className="space-y-12 animate-fade-in-up">
             <div className="flex justify-between items-center px-2">
                <div className="space-y-1">
                   <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                      <PlusCircle className="w-6 h-6 text-primary" /> Technical Enhancements
                   </h3>
                   <p className="text-sm font-medium text-muted-foreground">Select optional nodes to scale your production mesh.</p>
                </div>
                <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 px-4 h-9 font-black uppercase text-[10px] tracking-widest">
                   {availableAddOns.length} COMPATIBLE NODES
                </Badge>
             </div>

             {loadingAddOns ? (
               <div className="flex flex-col items-center justify-center py-24 gap-4 opacity-40">
                  <Loader2 className="w-10 h-10 animate-spin text-primary" />
                  <p className="text-[10px] font-black uppercase tracking-widest">Resolving Registry...</p>
               </div>
             ) : availableAddOns.length === 0 ? (
               <EmptyState 
                 icon={Puzzle} 
                 title="No Compatible Enhancements" 
                 description="The selected tier is fully optimized and does not require additional nodes at this stage." 
               />
             ) : (
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {availableAddOns.map((addon) => {
                    const isSelected = form.selectedAddOnIds?.includes(addon.id);
                    const IconComp = ICON_MAP[addon.icon] || PlusCircle;
                    
                    const override = selectedPackage?.metadata?.addOnPriceOverrides?.[addon.id];
                    const displayPrice = override || addon.metadata?.basePrice || '---';

                    return (
                      <div 
                        key={addon.id}
                        onClick={() => toggleAddOn(addon.id)}
                        className={cn(
                          "p-8 !rounded-lg border-2 transition-all duration-700 cursor-pointer flex flex-col justify-between gap-6 group relative overflow-hidden",
                          isSelected 
                            ? "bg-primary text-primary-foreground border-primary shadow-3xl scale-[1.02]" 
                            : "bg-secondary/5 border-transparent hover:border-primary/20 shadow-xl"
                        )}
                      >
                         <div className="flex justify-between items-start">
                            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center border", isSelected ? "bg-white/20 border-white/20" : "bg-primary/5 border-primary/10 text-primary")}>
                               <IconComp className="w-6 h-6" />
                            </div>
                            <Checkbox checked={isSelected} onCheckedChange={() => toggleAddOn(addon.id)} />
                         </div>
                         <div className="space-y-2">
                            <h4 className="font-black text-xl uppercase tracking-tight leading-none">{addon.title}</h4>
                            <p className={cn("text-[10px] font-medium leading-relaxed opacity-70", isSelected ? "text-white" : "")}>{addon.description}</p>
                         </div>
                         <div className="pt-4 border-t border-white/10 flex justify-between items-center">
                            <div className="flex items-center gap-2">
                               <span className={cn("text-lg font-black", isSelected ? "text-white" : "text-primary")}>+${displayPrice}</span>
                               {override && <Badge variant="outline" className="text-[6px] font-black border-white/20 text-white px-1 h-3.5">DEDICATED</Badge>}
                            </div>
                            <span className={cn("text-[8px] font-black uppercase tracking-widest opacity-40", isSelected ? "text-white" : "")}>Registry Item</span>
                         </div>
                      </div>
                    );
                  })}
               </div>
             )}

             <div className="p-8 bg-primary/5 !rounded-lg border border-primary/20 flex gap-6 shadow-inner items-center">
                <Info className="w-10 h-10 text-primary shrink-0 opacity-40" />
                <div className="space-y-1">
                   <p className="text-xs font-black uppercase tracking-widest text-primary">Technical Sync Active</p>
                   <p className="text-[10px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider">
                      Selected enhancements will be forensicially integrated into the project proposal and initial production blueprint.
                   </p>
                </div>
             </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-12 animate-fade-in-up">
             <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Existing Website URL (Optional)</Label>
                <div className="relative group max-w-xl">
                   <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                   <Input placeholder="https://www.yourcurrentsite.com" value={form.existingWebsite} onChange={e => setForm({...form, existingWebsite: e.target.value})} className="pl-12 h-14 rounded-2xl bg-secondary/10" />
                </div>
             </div>

             <div className="space-y-6">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Branding Readiness Mesh</Label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                   {[
                     { id: 'ready', label: 'Assets Ready', desc: 'Logos and style guide finalized.', icon: ShieldCheck },
                     { id: 'needed', label: 'Need New Brand', desc: 'Require design and identity nodes.', icon: Palette },
                     { id: 'partial', label: 'Partial Polish', desc: 'Need updates to existing assets.', icon: RotateCcw }
                   ].map(opt => (
                     <button 
                      key={opt.id}
                      onClick={() => setForm({...form, brandingStatus: opt.id})}
                      className={cn(
                        "p-8 !rounded-lg border-2 transition-all duration-300 text-center space-y-4 group",
                        form.brandingStatus === opt.id ? "bg-primary/5 border-primary shadow-xl" : "bg-secondary/5 border-transparent hover:border-primary/20"
                      )}
                     >
                        <opt.icon className={cn("w-8 h-8 mx-auto transition-transform group-hover:scale-110", form.brandingStatus === opt.id ? "text-primary" : "text-muted-foreground opacity-40")} />
                        <div className="space-y-1">
                           <p className="text-sm font-black uppercase">{opt.label}</p>
                           <p className="text-[10px] font-medium text-muted-foreground leading-relaxed">{opt.desc}</p>
                        </div>
                     </button>
                   ))}
                </div>
             </div>

             {(form.brandingStatus === 'ready' || form.brandingStatus === 'partial') && (
               <div className="space-y-4 animate-fade-in-up">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Current Brand Identity (Logo)</Label>
                  <div className="flex flex-col sm:flex-row items-center gap-8 p-8 bg-secondary/5 !rounded-lg border border-border/50">
                    <div className="relative group/logo shrink-0">
                       <div className="w-24 h-24 rounded-2xl bg-background border-2 border-border/50 flex items-center justify-center overflow-hidden shadow-inner relative transition-all duration-500 group-hover:scale-105">
                          {form.logo ? (
                             <img src={normalizeStorageUrl(form.logo)} alt="Logo" className="w-full h-full object-contain p-2" />
                          ) : (
                             <ImageIcon className="w-8 h-8 text-muted-foreground/20" />
                          )}
                          {isProcessing === 'logo_upload' && (
                             <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2">
                                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                             </div>
                          )}
                       </div>
                       <button 
                        type="button"
                        onClick={() => logoInputRef.current?.click()}
                        className="absolute -bottom-2 -right-2 p-2.5 bg-primary text-white rounded-xl shadow-xl hover:scale-110 active:scale-95 transition-all z-30"
                       >
                         <Upload className="w-4 h-4" />
                       </button>
                       <input ref={logoInputRef} type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                    </div>
                    <div className="flex-1 space-y-1 text-center sm:text-left">
                       <p className="text-sm font-black uppercase tracking-tight">Upload Current Logo</p>
                       <p className="text-[9px] font-medium text-muted-foreground uppercase leading-relaxed tracking-wider opacity-60">
                         High-fidelity visual for your entity. Optimized to WebP. Max 20MB.
                       </p>
                    </div>
                  </div>
               </div>
             )}
          </div>
        )}

        {step === 6 && (
          <div className="space-y-10 animate-fade-in-up">
            <div className="space-y-3">
               <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Mission Requirements (Mandatory)</Label>
               <Textarea 
                placeholder="Describe your technical objectives and specific requirements..." 
                className="min-h-[180px] !rounded-lg p-8 text-sm font-medium leading-relaxed bg-secondary/10 border-border/50"
                value={form.requirements}
                onChange={e => setForm({...form, requirements: e.target.value})}
               />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
               <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Capital Allocation (Budget Range)</Label>
                  <Select value={form.budget} onValueChange={v => setForm({...form, budget: v})}>
                     <SelectTrigger className="h-14 rounded-2xl bg-secondary/10 px-6">
                        <SelectValue placeholder="Select Range" />
                     </SelectTrigger>
                     <SelectContent className="rounded-xl">
                        <SelectItem value="2500-5000">$2,500 - $5,000</SelectItem>
                        <SelectItem value="5000-10000">$5,000 - $10,000</SelectItem>
                        <SelectItem value="10000-25000">$10,000 - $25,000</SelectItem>
                        <SelectItem value="25000+">$25,000+</SelectItem>
                     </SelectContent>
                  </Select>
               </div>
               <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Temporal Expectation (Timeline)</Label>
                  <Select value={form.timeline} onValueChange={v => setForm({...form, timeline: v})}>
                     <SelectTrigger className="h-14 rounded-2xl bg-secondary/10 px-6">
                        <SelectValue placeholder="Select Duration" />
                     </SelectTrigger>
                     <SelectContent className="rounded-xl">
                        <SelectItem value="asap">ASAP (Immediate Node)</SelectItem>
                        <SelectItem value="normal">Normal (4-8 Weeks)</SelectItem>
                        <SelectItem value="long">Extended (3+ Months)</SelectItem>
                     </SelectContent>
                  </Select>
               </div>
            </div>
          </div>
        )}

        {step === 7 && (
           <div className="space-y-10 animate-fade-in-up">
              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Reference Links (Inspiration)</Label>
                <Textarea 
                 placeholder="List any competitor nodes or visual inspirations..." 
                 className="min-h-[120px] !rounded-lg p-6 text-sm font-medium bg-secondary/10"
                 value={form.referenceLinks}
                 onChange={e => setForm({...form, referenceLinks: e.target.value})}
                />
              </div>

              <div className="space-y-6">
                 <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Binary Artifacts (File Uploads)</Label>
                 <div 
                  onClick={() => artifactInputRef.current?.click()}
                  className="p-12 border-2 border-dashed border-border/50 !rounded-lg bg-secondary/5 text-center space-y-6 group hover:border-primary/40 transition-all duration-500 cursor-pointer relative overflow-hidden"
                 >
                    {isProcessing === 'artifact_upload' && (
                      <div className="absolute inset-0 bg-background/60 backdrop-blur-sm flex flex-col items-center justify-center gap-4 z-20">
                         <Loader2 className="w-12 h-12 animate-spin text-primary" />
                         <p className="text-[10px] font-black uppercase tracking-widest">Propagating Binary Node...</p>
                      </div>
                    )}
                    <Upload className="w-12 h-12 mx-auto text-muted-foreground opacity-30 group-hover:scale-110 group-hover:text-primary transition-all duration-500" />
                    <div className="space-y-1">
                       <p className="text-sm font-black uppercase tracking-widest">Select Managed Resources</p>
                       <p className="text-[10px] font-medium text-muted-foreground uppercase opacity-60">Max node scale: 20MB per item</p>
                    </div>
                    <input type="file" ref={artifactInputRef} className="hidden" multiple onChange={handleArtifactUpload} />
                 </div>

                 {form.fileUrls?.length > 0 && (
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                      {form.fileUrls.map((file: any, idx: number) => (
                        <div key={idx} className="flex items-center justify-between p-4 bg-primary/5 border border-primary/20 rounded-2xl animate-fade-in-up">
                           <div className="flex items-center gap-3 min-w-0">
                              <FileIcon className="w-5 h-5 text-primary shrink-0" />
                              <p className="text-[10px] font-bold truncate">{file.name}</p>
                           </div>
                           <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              setForm((prev: any) => ({ ...prev, fileUrls: prev.fileUrls.filter((_: any, i: number) => i !== idx) }));
                            }}
                            className="p-1 text-destructive hover:bg-destructive/10 rounded-xl"
                           >
                              <X className="w-4 h-4" />
                           </button>
                        </div>
                      ))}
                   </div>
                 )}
              </div>
           </div>
        )}

        {step === 8 && (
           <div className="space-y-8 animate-fade-in-up">
              <div className="space-y-6">
                <h3 className="text-2xl font-black uppercase tracking-tight flex items-center gap-3">
                   <FileSearch className="w-7 h-7 text-primary" /> Technical Review Audit
                </h3>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                   <div className="lg:col-span-2 space-y-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                        <Card className="border-none bg-secondary/10 p-4 sm:p-5 !rounded-lg space-y-3">
                           <h4 className="text-[10px] font-black uppercase tracking-widest text-primary border-b border-primary/10 pb-2 flex items-center gap-2">
                              <User className="w-3 h-3" /> Identity Hub
                           </h4>
                           <div className="space-y-2">
                              <p className="text-lg font-black leading-none uppercase">{form.company}</p>
                              <p className="text-xs font-bold text-muted-foreground">{form.name} • {form.email}</p>
                              <p className="text-xs font-bold text-muted-foreground">{form.phone}</p>
                           </div>
                        </Card>
                        <Card className="border-none bg-secondary/10 p-4 sm:p-5 !rounded-lg space-y-3">
                           <h4 className="text-[10px] font-black uppercase tracking-widest text-primary border-b border-primary/10 pb-2 flex items-center gap-2">
                              <Zap className="w-3 h-3" /> Technical Path
                           </h4>
                           <div className="space-y-2">
                              <p className="text-lg font-black leading-none uppercase">{selectedService?.title || 'Custom'}</p>
                              <div className="flex items-center gap-2">
                                 <p className="text-xs font-bold text-muted-foreground">{selectedPackage?.title} Tier</p>
                                 <Badge variant="outline" className="text-[7px] font-black uppercase border-primary/30 text-primary">{form.billingCycle}</Badge>
                              </div>
                              <p className="text-[10px] font-black text-primary uppercase mt-2">Mode: {selectedPackage?.metadata?.pricingMode || 'AUTO'}</p>
                           </div>
                        </Card>
                      </div>

                      <Card className="border-none bg-secondary/10 p-4 sm:p-5 !rounded-lg space-y-3">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-primary border-b border-primary/10 pb-2 flex items-center gap-2">
                           <Target className="w-3 h-3" /> Mission Parameters
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                           <div className="space-y-2">
                              <p className="text-[8px] font-black uppercase opacity-40">Requirements Summary</p>
                              <p className="text-xs font-medium italic leading-relaxed line-clamp-4">{form.requirements}</p>
                           </div>
                           <div className="grid grid-cols-2 gap-4">
                              <div>
                                 <p className="text-[8px] font-black uppercase opacity-40">Budget Range</p>
                                 <p className="font-black text-sm">${form.budget}</p>
                              </div>
                              <div>
                                 <p className="text-[8px] font-black uppercase opacity-40">Timeline</p>
                                 <p className="font-black text-sm uppercase">{form.timeline}</p>
                              </div>
                           </div>
                        </div>
                      </Card>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                        <Card className="border-none bg-secondary/10 p-4 sm:p-5 !rounded-lg space-y-3">
                           <h4 className="text-[10px] font-black uppercase tracking-widest text-primary border-b border-primary/10 pb-2 flex items-center gap-2">
                              <PlusCircle className="w-3 h-3" /> Enhancement Mesh
                           </h4>
                           <div className="flex flex-wrap gap-2">
                              {selectedAddOns.length > 0 ? selectedAddOns.map(addon => (
                                <Badge key={addon.id} variant="outline" className="bg-background border-primary/20 text-primary text-[8px] font-black uppercase">
                                  {addon.title} 
                                  {selectedPackage?.metadata?.addOnPriceOverrides?.[addon.id] && " (DEDICATED)"}
                                </Badge>
                              )) : <p className="text-[10px] italic opacity-40 font-bold">No enhancements selected.</p>}
                           </div>
                        </Card>
                        <Card className="border-none bg-secondary/10 p-4 sm:p-5 !rounded-lg space-y-3">
                           <h4 className="text-[10px] font-black uppercase tracking-widest text-primary border-b border-primary/10 pb-2 flex items-center gap-2">
                              <FileCheck className="w-3 h-3" /> Artifact Registry
                           </h4>
                           <div className="space-y-2">
                              {form.fileUrls?.length > 0 ? form.fileUrls.map((file: any, i: number) => (
                                <div key={i} className="flex items-center gap-2 text-[9px] font-bold truncate">
                                   <FileIcon className="w-3 h-3 text-primary opacity-40" />
                                   <span className="truncate">{file.name}</span>
                                </div>
                              )) : <p className="text-[10px] italic opacity-40 font-bold">No binary artifacts.</p>}
                           </div>
                        </Card>
                      </div>
                   </div>

                   <div className="space-y-8">
                      <Card className="border-none bg-primary text-primary-foreground p-5 sm:p-6 !rounded-lg shadow-3xl shadow-primary/20 space-y-6">
                         <h4 className="text-xl font-black uppercase tracking-[0.25em] border-b border-white/20 pb-4">Capital Ledger</h4>
                         <div className="space-y-3">
                            <div className="flex justify-between items-center text-[10px] font-bold opacity-60 uppercase tracking-widest">
                               <span>Tier Base ({form.billingCycle})</span>
                               <span>{selectedCurrency} {financialSummary.isCustom ? 'Custom' : financialSummary.base.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center text-[10px] font-bold opacity-60 uppercase tracking-widest">
                               <span>Enhancements</span>
                               <span>{selectedCurrency} {financialSummary.addOnsTotal.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center text-[10px] font-bold opacity-60 uppercase tracking-widest">
                               <span>Tax (13%)</span>
                               <span>{selectedCurrency} {financialSummary.tax.toLocaleString()}</span>
                            </div>
                            <div className="h-px w-full bg-white/20 my-4" />
                            <div className="flex justify-between items-end">
                               <span className="text-xs font-black uppercase tracking-widest">Total Investment</span>
                               <span className="text-4xl font-black tracking-tighter leading-none">{selectedCurrency} {financialSummary.isCustom ? 'Custom' : financialSummary.total.toLocaleString()}</span>
                            </div>
                         </div>
                         <div className="pt-6 border-t border-white/20">
                            <div className="p-3 sm:p-4 bg-white/10 !rounded-lg border border-white/20 flex items-center justify-between">
                               <div>
                                  <p className="text-[9px] font-black uppercase opacity-60">Priority Deposit</p>
                                  <p className="text-xl font-black">{selectedCurrency} {financialSummary.deposit.toLocaleString()}</p>
                               </div>
                               <Zap className="w-6 h-6 text-white animate-pulse" />
                            </div>
                         </div>
                      </Card>

                      <div 
                        className="flex items-center gap-4 p-6 bg-background !rounded-lg border-2 border-primary/40 hover:border-primary shadow-2xl transition-all cursor-pointer group"
                        onClick={() => setForm((f: any) => ({...f, advancePayment: !f.advancePayment}))}
                      >
                          <Checkbox checked={form.advancePayment} onCheckedChange={(c) => setForm((f: any) => ({...f, advancePayment: c === true}))} className="h-6 w-6" />
                          <div className="text-left flex-1">
                            <p className="text-sm font-black uppercase tracking-widest text-primary">Settle Priority Deposit</p>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase">Lock mission node for execution</p>
                          </div>
                      </div>
                   </div>
                </div>

                <div className="pt-12 border-t border-border/20 space-y-10">
                   <div className="space-y-4">
                      <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                         <ShieldCheck className="w-6 h-6 text-primary" /> Compliance Mesh Handshake
                      </h3>
                      <p className="text-sm font-medium text-muted-foreground">Please establish a secure consent handshake for each technical protocol.</p>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                      {[
                        { key: 'agreement', label: 'Service Agreement', slug: 'master-service-agreement' },
                        { key: 'privacy', label: 'Privacy Policy', slug: 'privacy-policy' },
                        { key: 'terms', label: 'Terms & Conditions', slug: 'terms-of-service' },
                        { key: 'cookies', label: 'Cookie Policy', slug: 'cookie-policy' }
                      ].map((policy) => (
                        <div key={policy.key} className="p-4 sm:p-5 bg-secondary/10 !rounded-lg border border-border/50 flex items-start gap-3 hover:bg-background transition-colors group">
                           <div className="min-w-0 flex-1 space-y-2">
                              <button
                                type="button"
                                role="checkbox"
                                aria-checked={form.consent[policy.key] === true}
                                onClick={() => setForm((prev: any) => ({
                                  ...prev,
                                  consent: { ...prev.consent, [policy.key]: !prev.consent[policy.key] }
                                }))}
                                className="flex w-full items-start gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-sm"
                              >
                                <span className={cn(
                                  "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border-2 transition-colors",
                                  form.consent[policy.key] === true
                                    ? "border-primary bg-primary text-primary-foreground"
                                    : "border-primary bg-background text-transparent"
                                )}>
                                  <Check className="h-3.5 w-3.5" />
                                </span>
                                <span className="text-xs font-black uppercase tracking-widest leading-tight">
                                  Consent to {policy.label}
                                </span>
                              </button>
                              <Link
                                href={`/legal/${policy.slug}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="ml-8 text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1.5"
                              >
                                Open Discovery Node <ExternalLink className="w-2.5 h-2.5" />
                              </Link>
                           </div>
                        </div>
                      ))}
                   </div>
                </div>

                <div className="flex items-center justify-center gap-4 opacity-40 select-none">
                   <ShieldCheck className="w-6 h-6 text-primary" />
                   <p className="text-[10px] font-black uppercase tracking-[0.5em]">AES-256 SECURE MISSION STABILIZATION NODE</p>
                </div>
              </div>
           </div>
        )}
      </div>

      <footer className={cn("pt-10 border-t border-border/10 flex flex-col sm:flex-row justify-between items-center gap-8 shrink-0", isModal ? "" : "p-10 bg-secondary/5 !rounded-lg")}>
        <div className="flex gap-4 w-full sm:w-auto">
          {step > 1 && (
            <Button variant="ghost" onClick={prevStep} className="flex-1 sm:flex-none gap-2 px-10 rounded-xl font-black uppercase text-[10px] tracking-widest h-14 transition-all">
              <ChevronLeft className="w-5 h-5" /> Back
            </Button>
          )}
          {!isModal && (
            <Button variant="outline" onClick={() => toast({ title: "Node Archived", description: "Your discovery draft is preserved in registry." })} className="flex-1 sm:flex-none gap-2 px-10 rounded-xl font-black uppercase text-[10px] tracking-widest h-14 border-border/50">
              <Save className="w-5 h-5" /> Save Staging
            </Button>
          )}
        </div>

        <div className="w-full sm:w-auto flex gap-4">
          {step < totalSteps ? (
            <Button 
              onClick={nextStep} 
              className={cn(
                "w-full sm:w-auto gap-4 px-16 md:px-24 h-16 rounded-2xl font-black uppercase text-xs tracking-widest shadow-2xl transition-all",
                !canProgress() && "opacity-50 grayscale cursor-not-allowed"
              )}
            >
              Continue Mission <ChevronRight className="w-5 h-5" />
            </Button>
          ) : (
            <Button onClick={handleFinalSubmit} disabled={!!isProcessing || !canProgress()} className="w-full sm:w-auto gap-4 px-16 md:px-32 h-16 !rounded-lg font-black uppercase text-sm tracking-widest shadow-[0_20px_50px_rgba(var(--primary),0.3)] bg-primary text-white">
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Rocket className="w-4 h-4 fill-current" />}
              Stabilize Mission
            </Button>
          )}
        </div>
      </footer>
    </div>
  );
}
