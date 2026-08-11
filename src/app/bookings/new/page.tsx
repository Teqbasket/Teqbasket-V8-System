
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
  Globe, 
  Briefcase, 
  CreditCard, 
  Target,
  FileText,
  Link as LinkIcon,
  MessageSquare,
  DollarSign,
  Clock,
  Layout,
  Layers,
  Save,
  ArrowRight,
  Info
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useToast } from '@/hooks/use-toast';
import { stabilizeBooking } from '@/app/actions/booking';
import { orderBy, where } from 'firebase/firestore';

const STORAGE_KEY = 'apn_booking_draft';

export default function BookingEngine() {
  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  // Mesh Synchronization
  const { data: services, loading: loadingServices } = useQueryMesh<any>('services', [orderBy('displayOrder', 'asc')]);
  const { data: packages, loading: loadingPackages } = useQueryMesh<any>('packages', [where('status', '==', 'published'), orderBy('displayOrder', 'asc')]);

  // Form State
  const [form, setForm] = useState<any>({
    name: '',
    email: '',
    company: '',
    phone: '',
    serviceId: '',
    packageId: '',
    selectedAddOns: [],
    existingWebsite: '',
    brandingStatus: 'ready', // ready, partial, none
    requirements: '',
    budget: '',
    timeline: 'normal', // urgent, normal, flexible
    referenceLinks: '',
    fileUrls: [],
    advancePayment: false
  });

  // Load Draft
  useEffect(() => {
    const draft = localStorage.getItem(STORAGE_KEY);
    if (draft) {
      try {
        setForm(JSON.parse(draft));
        toast({ title: "Draft Synchronized", description: "Your previous progress has been restored." });
      } catch (e) {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  // Auto-Save
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
  }, [form]);

  const totalSteps = 14;
  const progress = (step / totalSteps) * 100;

  const nextStep = () => setStep(prev => Math.min(prev + 1, totalSteps));
  const prevStep = () => setStep(prev => Math.max(prev - 1, 1));

  const handleFinalSubmit = async () => {
    setIsProcessing(true);
    try {
      const result = await stabilizeBooking({
        ...form,
        status: 'SUBMITTED',
        title: `Service Request: ${form.company || form.name}`
      });

      if (result.success) {
        localStorage.removeItem(STORAGE_KEY);
        
        if (result.checkoutUrl) {
          toast({ title: "Redirecting to Stripe", description: "Stabilizing secure payment node..." });
          window.location.href = result.checkoutUrl;
        } else {
          toast({ title: "Mission Synchronized", description: `Your booking ${result.displayId} has been propagated.` });
          router.push('/');
        }
      } else {
        toast({ variant: "destructive", title: "Stabilization Failed", description: result.error });
      }
    } catch (error: any) {
      toast({ variant: "destructive", title: "System Error", description: error.message });
    } finally {
      setIsProcessing(false);
    }
  };

  const selectedService = services.find(s => s.id === form.serviceId);
  const selectedPackage = packages.find(p => p.id === form.packageId);

  return (
    <div className="min-h-screen bg-background p-6 md:p-12 lg:p-24 liquid-mesh">
      <div className="max-w-4xl mx-auto space-y-12">
        
        {/* Header Node */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="space-y-2 text-center md:text-left">
            <Badge variant="default" className="bg-primary/10 text-primary border-primary/20 px-4 py-1">
              Step {step} of {totalSteps}
            </Badge>
            <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-gradient leading-none">
              Project Initiation
            </h1>
            <p className="text-muted-foreground font-medium uppercase tracking-[0.2em] text-[10px]">
              Neural Intake Mesh • Registry V2.0
            </p>
          </div>
          <div className="flex items-center gap-4">
             <div className="text-right hidden md:block">
               <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Completion Level</p>
               <p className="text-2xl font-black text-primary">{Math.round(progress)}%</p>
             </div>
             <div className="w-16 h-16 rounded-full border-4 border-primary/10 flex items-center justify-center p-1">
                <div className="w-full h-full rounded-full border-4 border-primary" style={{ clipPath: `inset(${100 - progress}% 0 0 0)` }} />
             </div>
          </div>
        </div>

        <Progress value={progress} className="h-1.5 bg-secondary/20" />

        {/* Step Mesh Container */}
        <Card className="border-none glass-card shadow-2xl overflow-hidden min-h-[500px] flex flex-col">
          <CardContent className="p-10 md:p-16 flex-1 flex flex-col justify-center">
            
            {/* Step 1: Details */}
            {step === 1 && (
              <div className="space-y-8 animate-fade-in-up">
                <div className="space-y-4">
                  <h3 className="text-3xl font-black tracking-tight flex items-center gap-3">
                    <Briefcase className="w-8 h-8 text-primary" /> Primary Handshake
                  </h3>
                  <p className="text-muted-foreground text-lg font-medium">Identify your corporate entity and primary liaison.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Full Identity Name</label>
                    <Input placeholder="Liaison Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="h-12 rounded-2xl" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Corporate Email</label>
                    <Input type="email" placeholder="officer@entity.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="h-12 rounded-2xl" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Company / Entity</label>
                    <Input placeholder="Entity Hub" value={form.company} onChange={e => setForm({...form, company: e.target.value})} className="h-12 rounded-2xl" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Propagation Phone</label>
                    <Input placeholder="+1 (555) 000-0000" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="h-12 rounded-2xl" />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Service Selection */}
            {step === 2 && (
              <div className="space-y-8 animate-fade-in-up">
                <div className="space-y-4">
                  <h3 className="text-3xl font-black tracking-tight flex items-center gap-3">
                    <Layers className="w-8 h-8 text-primary" /> Service Mesh
                  </h3>
                  <p className="text-muted-foreground text-lg font-medium">Select the core operational module you wish to initialize.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {loadingServices ? (
                    <div className="col-span-2 py-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
                  ) : (
                    services.map((s: any) => (
                      <div 
                        key={s.id}
                        onClick={() => setForm({...form, serviceId: s.id})}
                        className={cn(
                          "p-6 rounded-[2rem] border-2 cursor-pointer transition-all duration-300 group",
                          form.serviceId === s.id ? "bg-primary text-primary-foreground border-primary shadow-xl shadow-primary/20 scale-[1.02]" : "bg-secondary/10 border-transparent hover:border-primary/30"
                        )}
                      >
                        <h4 className="font-black text-xl mb-2">{s.title}</h4>
                        <p className={cn("text-xs font-medium line-clamp-2", form.serviceId === s.id ? "text-primary-foreground/80" : "text-muted-foreground")}>{s.description}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Step 3: Package */}
            {step === 3 && (
              <div className="space-y-8 animate-fade-in-up">
                <div className="space-y-4">
                  <h3 className="text-3xl font-black tracking-tight flex items-center gap-3">
                    <CreditCard className="w-8 h-8 text-primary" /> Pricing Tier
                  </h3>
                  <p className="text-muted-foreground text-lg font-medium">Select a technical tier that aligns with your operational scale.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {loadingPackages ? (
                    <div className="col-span-2 py-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
                  ) : (
                    packages.map((p: any) => (
                      <div 
                        key={p.id}
                        onClick={() => setForm({...form, packageId: p.id, selectedAddOns: []})}
                        className={cn(
                          "p-8 rounded-[2.5rem] border-2 cursor-pointer transition-all duration-500 flex flex-col",
                          form.packageId === p.id ? "bg-primary text-primary-foreground border-primary shadow-2xl shadow-primary/20 scale-[1.02]" : "bg-secondary/10 border-transparent hover:border-primary/20"
                        )}
                      >
                        <div className="flex justify-between items-start mb-4">
                          <h4 className="font-black text-2xl tracking-tight">{p.name}</h4>
                          <span className={cn("text-xl font-black tracking-tighter", form.packageId === p.id ? "text-white" : "text-primary")}>{p.price}</span>
                        </div>
                        <p className={cn("text-xs font-medium line-clamp-2 mb-6", form.packageId === p.id ? "text-primary-foreground/70" : "text-muted-foreground")}>{p.description}</p>
                        <div className="flex flex-wrap gap-2 mt-auto">
                          {p.features?.slice(0, 3).map((f: string, i: number) => (
                            <Badge key={i} variant="outline" className={cn("text-[8px] font-black uppercase", form.packageId === p.id ? "border-white/20 text-white" : "border-primary/20 text-primary")}>
                              {f}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Step 4: Add-ons */}
            {step === 4 && (
              <div className="space-y-8 animate-fade-in-up">
                <div className="space-y-4">
                  <h3 className="text-3xl font-black tracking-tight flex items-center gap-3">
                    <Zap className="w-8 h-8 text-primary" /> Expansion Nodes
                  </h3>
                  <p className="text-muted-foreground text-lg font-medium">Inject additional capabilities into your infrastructure.</p>
                </div>
                {!selectedPackage ? (
                   <p className="p-12 text-center text-muted-foreground font-black uppercase tracking-widest text-xs italic">Return to Step 3 to select a base node.</p>
                ) : (
                  <div className="space-y-4">
                    {selectedPackage.addOns?.map((addon: any, i: number) => (
                      <div 
                        key={i}
                        onClick={() => {
                          const exists = form.selectedAddOns.includes(addon.name);
                          setForm({...form, selectedAddOns: exists ? form.selectedAddOns.filter((n: string) => n !== addon.name) : [...form.selectedAddOns, addon.name]});
                        }}
                        className={cn(
                          "flex items-center justify-between p-6 rounded-3xl border-2 cursor-pointer transition-all",
                          form.selectedAddOns.includes(addon.name) ? "bg-primary/5 border-primary" : "bg-secondary/10 border-transparent"
                        )}
                      >
                        <div className="flex items-center gap-4">
                          <Checkbox checked={form.selectedAddOns.includes(addon.name)} className="rounded-full" />
                          <span className="font-bold">{addon.name}</span>
                        </div>
                        <span className="font-black text-primary">{addon.price}</span>
                      </div>
                    ))}
                    {(!selectedPackage.addOns || selectedPackage.addOns.length === 0) && (
                      <p className="text-sm font-bold text-muted-foreground text-center">No expansion nodes available for this tier.</p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Step 5: Existing Presence */}
            {step === 5 && (
              <div className="space-y-8 animate-fade-in-up">
                <div className="space-y-4">
                  <h3 className="text-3xl font-black tracking-tight flex items-center gap-3">
                    <Globe className="w-8 h-8 text-primary" /> Digital Domain
                  </h3>
                  <p className="text-muted-foreground text-lg font-medium">Provide details of your existing web node if applicable.</p>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Current URL (Leave blank if initialization)</label>
                  <div className="relative">
                    <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                    <Input placeholder="https://..." value={form.existingWebsite} onChange={e => setForm({...form, existingWebsite: e.target.value})} className="h-14 pl-12 rounded-2xl" />
                  </div>
                </div>
              </div>
            )}

            {/* Step 6: Branding */}
            {step === 6 && (
              <div className="space-y-8 animate-fade-in-up">
                <div className="space-y-4">
                  <h3 className="text-3xl font-black tracking-tight flex items-center gap-3">
                    <Layout className="w-8 h-8 text-primary" /> Visual Identity
                  </h3>
                  <p className="text-muted-foreground text-lg font-medium">What is the status of your branding and logo assets?</p>
                </div>
                <div className="grid grid-cols-1 gap-4">
                  {[
                    { id: 'ready', label: 'Stabilized Assets', desc: 'I have complete brand guidelines and logo nodes ready for propagation.' },
                    { id: 'partial', label: 'Partial Registry', desc: 'I have a logo but require high-fidelity brand refinement.' },
                    { id: 'none', label: 'Initialization Phase', desc: 'I require full identity development from ground zero.' }
                  ].map(opt => (
                    <div 
                      key={opt.id}
                      onClick={() => setForm({...form, brandingStatus: opt.id})}
                      className={cn(
                        "p-8 rounded-[2rem] border-2 cursor-pointer transition-all",
                        form.brandingStatus === opt.id ? "bg-primary/5 border-primary" : "bg-secondary/10 border-transparent hover:border-primary/20"
                      )}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-black text-xl tracking-tight">{opt.label}</span>
                        <div className={cn("w-4 h-4 rounded-full border-2", form.brandingStatus === opt.id ? "bg-primary border-primary" : "border-muted-foreground/30")} />
                      </div>
                      <p className="text-xs font-medium text-muted-foreground">{opt.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 7: Requirements */}
            {step === 7 && (
              <div className="space-y-8 animate-fade-in-up">
                <div className="space-y-4">
                  <h3 className="text-3xl font-black tracking-tight flex items-center gap-3">
                    <MessageSquare className="w-8 h-8 text-primary" /> Project Narrative
                  </h3>
                  <p className="text-muted-foreground text-lg font-medium">Describe the clinical requirements and mission objectives.</p>
                </div>
                <Textarea 
                  placeholder="Deep dive into your project vision..." 
                  className="min-h-[250px] rounded-3xl p-8"
                  value={form.requirements}
                  onChange={e => setForm({...form, requirements: e.target.value})}
                />
              </div>
            )}

            {/* Step 8: Budget */}
            {step === 8 && (
              <div className="space-y-8 animate-fade-in-up">
                <div className="space-y-4">
                  <h3 className="text-3xl font-black tracking-tight flex items-center gap-3">
                    <DollarSign className="w-8 h-8 text-primary" /> Capital Allocation
                  </h3>
                  <p className="text-muted-foreground text-lg font-medium">Define your investment bandwidth for this operation.</p>
                </div>
                <Select value={form.budget} onValueChange={v => setForm({...form, budget: v})}>
                  <SelectTrigger className="h-16 rounded-2xl text-lg font-bold">
                    <SelectValue placeholder="Select budget range" />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    <SelectItem value="under_5k">Below $5,000</SelectItem>
                    <SelectItem value="5k_15k">$5,000 - $15,000</SelectItem>
                    <SelectItem value="15k_50k">$15,000 - $50,000</SelectItem>
                    <SelectItem value="50k_plus">$50,000+</SelectItem>
                    <SelectItem value="enterprise">Planetary Enterprise Scale</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Step 9: Timeline */}
            {step === 9 && (
              <div className="space-y-8 animate-fade-in-up">
                <div className="space-y-4">
                  <h3 className="text-3xl font-black tracking-tight flex items-center gap-3">
                    <Clock className="w-8 h-8 text-primary" /> Propagation Timeline
                  </h3>
                  <p className="text-muted-foreground text-lg font-medium">How critical is the delivery velocity for this mission?</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    { id: 'urgent', label: 'Hyper-Velocity', icon: Zap, color: 'text-orange-500' },
                    { id: 'normal', label: 'Standard Sync', icon: Clock, color: 'text-primary' },
                    { id: 'flexible', label: 'Flexible Node', icon: Shield, color: 'text-accent' }
                  ].map(opt => (
                    <div 
                      key={opt.id}
                      onClick={() => setForm({...form, timeline: opt.id})}
                      className={cn(
                        "p-10 rounded-[2.5rem] border-2 cursor-pointer transition-all text-center space-y-4",
                        form.timeline === opt.id ? "bg-primary/5 border-primary" : "bg-secondary/10 border-transparent"
                      )}
                    >
                      <opt.icon className={cn("w-12 h-12 mx-auto", opt.color)} />
                      <p className="font-black uppercase tracking-widest text-xs">{opt.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 10: References */}
            {step === 10 && (
              <div className="space-y-8 animate-fade-in-up">
                <div className="space-y-4">
                  <h3 className="text-3xl font-black tracking-tight flex items-center gap-3">
                    <Target className="w-8 h-8 text-primary" /> Reference Mesh
                  </h3>
                  <p className="text-muted-foreground text-lg font-medium">Provide links to inspiration or competing infrastructure.</p>
                </div>
                <Textarea 
                  placeholder="Provide URLs (one per line)..." 
                  className="min-h-[200px] rounded-3xl p-8"
                  value={form.referenceLinks}
                  onChange={e => setForm({...form, referenceLinks: e.target.value})}
                />
              </div>
            )}

            {/* Step 11: Files */}
            {step === 11 && (
              <div className="space-y-8 animate-fade-in-up">
                <div className="space-y-4">
                  <h3 className="text-3xl font-black tracking-tight flex items-center gap-3">
                    <FileText className="w-8 h-8 text-primary" /> Asset Repository
                  </h3>
                  <p className="text-muted-foreground text-lg font-medium">Provide URLs for relevant documentation or assets.</p>
                </div>
                <div className="p-12 text-center border-2 border-dashed border-border/30 rounded-[3rem] space-y-4">
                  <Info className="w-12 h-12 text-muted-foreground/30 mx-auto" />
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest leading-relaxed">
                    Integrated file upload mesh is clinically restricted to active client portal nodes. <br/> Please provide direct download links for initialization.
                  </p>
                  <Input 
                    placeholder="Registry Link (e.g. Drive, Dropbox)" 
                    className="mt-6 rounded-2xl h-14"
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        const val = e.currentTarget.value.trim();
                        if (val) {
                          setForm({...form, fileUrls: [...form.fileUrls, val]});
                          e.currentTarget.value = '';
                        }
                      }
                    }}
                  />
                  <div className="flex flex-wrap gap-2 mt-4">
                    {form.fileUrls.map((url: string, i: number) => (
                      <Badge key={i} className="py-2 px-4 rounded-xl gap-2">
                        {url.substring(0, 20)}... 
                        <button onClick={() => setForm({...form, fileUrls: form.fileUrls.filter((_: any, idx: number) => idx !== i)})} className="hover:text-destructive">×</button>
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 12: Review */}
            {step === 12 && (
              <div className="space-y-8 animate-fade-in-up">
                <div className="space-y-4">
                  <h3 className="text-3xl font-black tracking-tight flex items-center gap-3">
                    <CheckCircle2 className="w-8 h-8 text-green-500" /> Intake Audit
                  </h3>
                  <p className="text-muted-foreground text-lg font-medium">Verify the registry parameters before propagation.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="p-8 bg-secondary/10 rounded-[2rem] space-y-4">
                    <p className="text-[10px] font-black uppercase tracking-widest text-primary">Identity Node</p>
                    <p className="text-xl font-bold">{form.company || form.name}</p>
                    <p className="text-sm text-muted-foreground">{form.email}</p>
                  </div>
                  <div className="p-8 bg-secondary/10 rounded-[2rem] space-y-4">
                    <p className="text-[10px] font-black uppercase tracking-widest text-primary">Service Node</p>
                    <p className="text-xl font-bold">{selectedService?.title || 'Not Selected'}</p>
                    <p className="text-sm text-muted-foreground">{selectedPackage?.name} Tier</p>
                  </div>
                </div>
              </div>
            )}

            {/* Step 13: Payment */}
            {step === 13 && (
              <div className="space-y-8 animate-fade-in-up">
                <div className="space-y-4">
                  <h3 className="text-3xl font-black tracking-tight flex items-center gap-3">
                    <CreditCard className="w-8 h-8 text-primary" /> Advance Handshake
                  </h3>
                  <p className="text-muted-foreground text-lg font-medium">Optional: Accelerate propagation with a priority deposit.</p>
                </div>
                <div 
                  onClick={() => setForm({...form, advancePayment: !form.advancePayment})}
                  className={cn(
                    "p-12 rounded-[3rem] border-2 cursor-pointer transition-all flex flex-col items-center text-center space-y-6",
                    form.advancePayment ? "bg-primary text-primary-foreground border-primary shadow-2xl" : "bg-secondary/10 border-transparent hover:border-primary/20"
                  )}
                >
                   <Shield className={cn("w-16 h-16", form.advancePayment ? "text-white" : "text-primary")} />
                   <div>
                     <p className="text-2xl font-black tracking-tight">Escrow Priority Node</p>
                     <p className="text-sm opacity-80 mt-2 font-medium">Secure your spot in the delivery mesh with a $500 initial deposit.</p>
                   </div>
                   <div className={cn("px-8 py-3 rounded-full font-black text-xs uppercase tracking-widest", form.advancePayment ? "bg-white text-primary" : "bg-primary text-white")}>
                      {form.advancePayment ? 'Priority Active' : 'Initialize Advance'}
                   </div>
                </div>
              </div>
            )}

            {/* Step 14: Finalize */}
            {step === 14 && (
              <div className="space-y-8 animate-fade-in-up text-center">
                <div className="w-24 h-24 bg-primary/10 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 border border-primary/20">
                  <ArrowRight className="w-12 h-12 text-primary" />
                </div>
                <div className="space-y-4">
                  <h3 className="text-4xl font-black tracking-tight">Mesh Stabilization</h3>
                  <p className="text-muted-foreground text-xl font-medium max-w-lg mx-auto leading-relaxed">
                    By clicking finalize, you trigger the clinical propagation of your service request to the APN Security Kernel.
                  </p>
                </div>
              </div>
            )}

          </CardContent>

          {/* Footer Controls */}
          <CardFooter className="p-10 border-t border-border/10 bg-secondary/5">
            <div className="w-full flex flex-col sm:flex-row justify-between items-center gap-6">
              <div className="flex gap-4 w-full sm:w-auto">
                {step > 1 && (
                  <Button variant="ghost" onClick={prevStep} className="gap-2 px-8 rounded-2xl font-black uppercase text-xs tracking-widest">
                    <ChevronLeft className="w-4 h-4" /> Back
                  </Button>
                )}
                <Button variant="outline" onClick={() => toast({ title: "Draft Stabilized", description: "Operation state recorded in local mesh." })} className="gap-2 px-8 rounded-2xl font-black uppercase text-xs tracking-widest">
                  <Save className="w-4 h-4" /> Save
                </Button>
              </div>

              <div className="w-full sm:w-auto flex gap-4">
                {step < totalSteps ? (
                  <Button onClick={nextStep} className="w-full sm:w-auto gap-2 px-12 h-14 rounded-2xl font-black uppercase text-sm tracking-[0.1em] shadow-2xl">
                    Next Phase <ChevronRight className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button onClick={handleFinalSubmit} disabled={isProcessing} className="w-full sm:w-auto gap-2 px-16 h-14 rounded-2xl font-black uppercase text-sm tracking-[0.1em] shadow-2xl shadow-primary/40 bg-primary">
                    {isProcessing ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Zap className="w-5 h-5 mr-2" />}
                    Finalize Propagation
                  </Button>
                )}
              </div>
            </div>
          </CardFooter>
        </Card>

        {/* Global Security Footer */}
        <p className="text-center text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/60">
          AES-256 GCM • APN Design Mesh • Protected Identity Node
        </p>
      </div>
    </div>
  );
}
