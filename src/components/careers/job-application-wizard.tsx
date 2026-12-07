'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  ChevronRight, 
  ChevronLeft, 
  Briefcase, 
  Zap, 
  Layers, 
  Link as LinkIcon, 
  FileText, 
  Upload, 
  Loader2, 
  CheckCircle2, 
  X, 
  ShieldCheck,
  Target,
  Info,
  Smartphone,
  Linkedin,
  Github,
  Award,
  BookOpen,
  ClipboardCheck,
  SendHorizontal
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { propagateMediaToRemote } from '@/app/actions/media-ops';
import { submitJobApplication } from '@/app/actions/career-ops';
import type { ManagedContentNode } from '@/types/domain';

/**
 * APN Job Application Architect - MULTI-STEP v1.0
 * 
 * High-fidelity ingestion mesh for candidate nodes.
 * Features: LocalDraft Persistence, Binary Propagation, and Validation Gates.
 */

const STORAGE_KEY_PREFIX = 'apn_job_app_';
const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB

interface JobApplicationWizardProps {
  vacancy: ManagedContentNode;
  onSuccess?: () => void;
}

export function JobApplicationWizard({ vacancy, onSuccess }: JobApplicationWizardProps) {
  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const { toast } = useToast();
  const resumeInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<any>({
    name: '',
    email: '',
    phone: '',
    location: '',
    workMode: 'REMOTE',
    experience: '',
    skills: '',
    history: '',
    education: '',
    portfolioUrl: '',
    githubUrl: '',
    linkedinUrl: '',
    resumeUrl: '',
    resumeName: '',
    coverLetter: ''
  });

  const storageKey = `${STORAGE_KEY_PREFIX}${vacancy.id}`;

  // 1. Registry Handshake: Resolve local draft
  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        setForm(JSON.parse(saved));
      } catch (e) {
        localStorage.removeItem(storageKey);
      }
    }
  }, [storageKey]);

  // 2. Draft Persistence Node
  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(form));
  }, [form, storageKey]);

  const totalSteps = 6;
  const progress = (step / totalSteps) * 100;

  const validateStep = (currentStep: number) => {
    switch (currentStep) {
      case 1: return !!(form.name.trim() && form.email.trim() && form.phone.trim());
      case 2: return !!(form.experience && form.skills.trim());
      case 3: return !!(form.history.trim());
      case 5: return !!form.resumeUrl;
      default: return true;
    }
  };

  const handleNext = () => {
    if (!validateStep(step)) {
      toast({ 
        variant: "destructive", 
        title: "Validation Error", 
        description: "Please satisfy mandatory fields to advance the protocol." 
      });
      return;
    }
    setStep(prev => Math.min(prev + 1, totalSteps));
  };

  const handleBack = () => setStep(prev => Math.max(prev - 1, 1));

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      toast({ variant: "destructive", title: "Scale Violation", description: "Node exceeds 20MB technical boundary." });
      return;
    }

    setIsProcessing('upload');
    const formData = new FormData();
    formData.append('file', file);

    try {
      const result = await propagateMediaToRemote(formData, 'MEDIA');
      if (result.success && result.url) {
        setForm((prev: any) => ({ ...prev, resumeUrl: result.url, resumeName: file.name }));
        toast({ title: "Artifact Synchronized", description: "Binary node established in registry." });
      } else {
        throw new Error(result.error);
      }
    } catch (err: any) {
      toast({ variant: "destructive", title: "Propagation Failed", description: err.message });
    } finally {
      setIsProcessing(null);
      if (e.target) e.target.value = '';
    }
  };

  const handleFinalSubmit = async () => {
    setIsProcessing('submit');
    try {
      const result = await submitJobApplication({
        ...form,
        vacancyId: vacancy.id,
        vacancyTitle: vacancy.title,
        skills: form.skills.split(',').map((s: string) => s.trim()).filter(Boolean),
        links: {
          portfolio: form.portfolioUrl,
          github: form.githubUrl,
          linkedin: form.linkedinUrl
        }
      });

      if (result.success) {
        localStorage.removeItem(storageKey);
        toast({ title: "Application Stabilized", description: `Registry ID: ${result.displayId}` });
        if (onSuccess) onSuccess();
      } else {
        toast({ variant: "destructive", title: "Submission Refused", description: result.error });
      }
    } catch (err: any) {
      toast({ variant: "destructive", title: "System Anomaly", description: err.message });
    } finally {
      setIsProcessing(null);
    }
  };

  const stepInfo = [
    { label: 'Identity', icon: User },
    { label: 'Profile', icon: Award },
    { label: 'Experience', icon: History },
    { label: 'Links', icon: LinkIcon },
    { label: 'Artifacts', icon: FileText },
    { label: 'Review', icon: Eye }
  ];

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto space-y-10 animate-fade-in-up">
      <header className="space-y-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
           <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                 {React.createElement(stepInfo[step-1].icon, { className: "w-6 h-6 text-primary" })}
              </div>
              <div>
                 <Badge variant="outline" className="text-[8px] font-black uppercase border-primary/20 bg-primary/5 text-primary mb-1">STAGE 0{step} OF 0{totalSteps}</Badge>
                 <h2 className="text-3xl font-black tracking-tighter uppercase font-headline leading-none">{stepInfo[step-1].label}</h2>
              </div>
           </div>
           <div className="w-full md:w-48 space-y-2">
              <div className="flex justify-between text-[9px] font-black uppercase opacity-40"><span>PROTOCOL PROGRESS</span><span>{Math.round(progress)}%</span></div>
              <Progress value={progress} className="h-1" />
           </div>
        </div>
      </header>

      <div className="flex-1 min-h-[400px]">
         {step === 1 && (
           <div className="space-y-8 animate-fade-in-up">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest ml-1">Legal Full Name <span className="text-primary">*</span></Label>
                    <div className="relative group">
                       <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-all" />
                       <Input placeholder="Enter your full name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="pl-12 h-14 rounded-xl bg-secondary/5 border-border/50" />
                    </div>
                 </div>
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest ml-1">Contact Email <span className="text-primary">*</span></Label>
                    <div className="relative group">
                       <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-all" />
                       <Input type="email" placeholder="name@email.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="pl-12 h-14 rounded-xl bg-secondary/5 border-border/50" />
                    </div>
                 </div>
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest ml-1">Phone Node <span className="text-primary">*</span></Label>
                    <div className="relative group">
                       <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-all" />
                       <Input placeholder="+1 (000) 000-0000" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="pl-12 h-14 rounded-xl bg-secondary/5 border-border/50" />
                    </div>
                 </div>
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest ml-1">Current Location / Timezone</Label>
                    <div className="relative group">
                       <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-all" />
                       <Input placeholder="City, Country" value={form.location} onChange={e => setForm({...form, location: e.target.value})} className="pl-12 h-14 rounded-xl bg-secondary/5 border-border/50" />
                    </div>
                 </div>
              </div>
           </div>
         )}

         {step === 2 && (
           <div className="space-y-8 animate-fade-in-up">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest ml-1">Experience Tier <span className="text-primary">*</span></Label>
                    <Select value={form.experience} onValueChange={v => setForm({...form, experience: v})}>
                       <SelectTrigger className="h-14 rounded-xl bg-secondary/5 border-border/50 px-6"><SelectValue placeholder="Select Experience Level" /></SelectTrigger>
                       <SelectContent className="rounded-xl">
                          <SelectItem value="ENTRY">ENTRY (0-2 YEARS)</SelectItem>
                          <SelectItem value="INTERMEDIATE">INTERMEDIATE (2-5 YEARS)</SelectItem>
                          <SelectItem value="SENIOR">SENIOR (5-8 YEARS)</SelectItem>
                          <SelectItem value="EXPERT">EXPERT (8+ YEARS)</SelectItem>
                       </SelectContent>
                    </Select>
                 </div>
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest ml-1">Preferred Work Mesh <span className="text-primary">*</span></Label>
                    <Select value={form.workMode} onValueChange={v => setForm({...form, workMode: v})}>
                       <SelectTrigger className="h-14 rounded-xl bg-secondary/5 border-border/50 px-6"><SelectValue /></SelectTrigger>
                       <SelectContent className="rounded-xl">
                          <SelectItem value="REMOTE">REMOTE NODE</SelectItem>
                          <SelectItem value="HYBRID">HYBRID MESH</SelectItem>
                          <SelectItem value="IN_PERSON">IN-PERSON HUB</SelectItem>
                       </SelectContent>
                    </Select>
                 </div>
              </div>
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase tracking-widest ml-1">Primary Skill Mesh <span className="text-primary">*</span></Label>
                 <Textarea 
                  placeholder="e.g. React, Node.js, Firebase, Project Management (comma separated)" 
                  value={form.skills} 
                  onChange={e => setForm({...form, skills: e.target.value})}
                  className="min-h-[120px] rounded-2xl p-6 text-sm"
                 />
                 <p className="text-[9px] font-bold text-muted-foreground uppercase mt-2 ml-1 opacity-60">Separate skills with commas for registry indexing.</p>
              </div>
           </div>
         )}

         {step === 3 && (
            <div className="space-y-8 animate-fade-in-up">
               <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest ml-1">Professional History (Previous Roles) <span className="text-primary">*</span></Label>
                  <Textarea 
                   placeholder="Outline your recent technical contributions and organizations..." 
                   value={form.history} 
                   onChange={e => setForm({...form, history: e.target.value})}
                   className="min-h-[180px] rounded-[2.5rem] p-8 text-sm leading-relaxed"
                  />
               </div>
               <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest ml-1">Educational Background</Label>
                  <Textarea 
                   placeholder="Degrees, certifications, or specialized bootcamps..." 
                   value={form.education} 
                   onChange={e => setForm({...form, education: e.target.value})}
                   className="min-h-[120px] rounded-[2.5rem] p-8 text-sm leading-relaxed bg-secondary/5"
                  />
               </div>
            </div>
         )}

         {step === 4 && (
            <div className="space-y-8 animate-fade-in-up">
               <div className="grid grid-cols-1 gap-6">
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase tracking-widest ml-1">LinkedIn Profile</Label>
                     <div className="relative group">
                        <Linkedin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-all" />
                        <Input placeholder="https://linkedin.com/in/username" value={form.linkedinUrl} onChange={e => setForm({...form, linkedinUrl: e.target.value})} className="pl-12 h-14 rounded-xl bg-secondary/5 border-border/50" />
                     </div>
                  </div>
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase tracking-widest ml-1">GitHub / Code Mesh</Label>
                     <div className="relative group">
                        <Github className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-all" />
                        <Input placeholder="https://github.com/username" value={form.githubUrl} onChange={e => setForm({...form, githubUrl: e.target.value})} className="pl-12 h-14 rounded-xl bg-secondary/5 border-border/50" />
                     </div>
                  </div>
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase tracking-widest ml-1">Portfolio / Personal Endpoint</Label>
                     <div className="relative group">
                        <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-all" />
                        <Input placeholder="https://www.yourportfolio.com" value={form.portfolioUrl} onChange={e => setForm({...form, portfolioUrl: e.target.value})} className="pl-12 h-14 rounded-xl bg-secondary/5 border-border/50" />
                     </div>
                  </div>
               </div>
            </div>
         )}

         {step === 5 && (
            <div className="space-y-8 animate-fade-in-up">
               <div className="space-y-4">
                  <Label className="text-[10px] font-black uppercase tracking-widest ml-1">Professional Resume (PDF Required) <span className="text-primary">*</span></Label>
                  <div 
                   onClick={() => !isProcessing && resumeInputRef.current?.click()}
                   className={cn(
                     "p-12 border-2 border-dashed rounded-[3rem] text-center transition-all duration-500 cursor-pointer relative overflow-hidden",
                     form.resumeUrl ? "bg-green-500/5 border-green-500/20" : "bg-secondary/5 border-border/40 hover:border-primary/40 hover:bg-secondary/10"
                   )}
                  >
                     {isProcessing === 'upload' ? (
                       <div className="flex flex-col items-center gap-4 animate-pulse">
                          <Loader2 className="w-10 h-10 animate-spin text-primary" />
                          <p className="text-[10px] font-black uppercase tracking-widest">Propagating Binary Node...</p>
                       </div>
                     ) : form.resumeUrl ? (
                       <div className="flex flex-col items-center gap-4 animate-scale-in">
                          <CheckCircle2 className="w-12 h-12 text-green-500" />
                          <div className="space-y-1">
                             <p className="text-sm font-black uppercase">{form.resumeName}</p>
                             <p className="text-[10px] font-bold text-muted-foreground uppercase opacity-60">Handshake verified</p>
                          </div>
                          <button 
                           onClick={(e) => { e.stopPropagation(); setForm({...form, resumeUrl: '', resumeName: ''}); }}
                           className="text-[9px] font-black uppercase text-destructive hover:underline mt-2"
                          >
                            Remove Node
                          </button>
                       </div>
                     ) : (
                       <div className="space-y-4">
                          <Upload className="w-12 h-12 mx-auto text-muted-foreground opacity-20" />
                          <div className="space-y-1">
                             <p className="text-sm font-black uppercase">Ingest Registry Document</p>
                             <p className="text-[10px] font-bold text-muted-foreground uppercase opacity-60">Max node scale: 20MB (PDF Only)</p>
                          </div>
                       </div>
                     )}
                     <input type="file" ref={resumeInputRef} className="hidden" accept="application/pdf" onChange={handleFileUpload} />
                  </div>
               </div>

               <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest ml-1">Cover Narrative (Optional)</Label>
                  <Textarea 
                   placeholder="Introduce yourself to our orchestrators..." 
                   value={form.coverLetter} 
                   onChange={e => setForm({...form, coverLetter: e.target.value})}
                   className="min-h-[150px] rounded-[2.5rem] p-8 text-sm leading-relaxed bg-secondary/5"
                  />
               </div>
            </div>
         )}

         {step === 6 && (
            <div className="space-y-10 animate-fade-in-up">
               <Card className="border-none bg-primary/5 border-2 border-primary/20 rounded-[3rem] p-10 space-y-8">
                  <div className="flex items-center gap-4 border-b border-primary/10 pb-6">
                     <Target className="w-8 h-8 text-primary" />
                     <div className="space-y-1">
                        <h3 className="text-2xl font-black uppercase tracking-tight">Final Registry Audit</h3>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Verify mission parameters before launch.</p>
                     </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                     <div className="space-y-6">
                        <div className="space-y-1">
                           <p className="text-[9px] font-black uppercase text-primary tracking-widest">Candidate Node</p>
                           <p className="text-lg font-black uppercase">{form.name}</p>
                           <p className="text-xs font-bold text-muted-foreground">{form.email}</p>
                        </div>
                        <div className="space-y-1">
                           <p className="text-[9px] font-black uppercase text-primary tracking-widest">Experience Mesh</p>
                           <p className="text-sm font-black uppercase">{form.experience.replace('_', ' ')} • {form.workMode}</p>
                        </div>
                     </div>
                     <div className="space-y-6">
                        <div className="space-y-1">
                           <p className="text-[9px] font-black uppercase text-primary tracking-widest">Target Vacancy</p>
                           <p className="text-lg font-black uppercase text-primary">{vacancy.title}</p>
                           <p className="text-[9px] font-bold text-muted-foreground uppercase">{vacancy.displayId}</p>
                        </div>
                        <div className="space-y-1">
                           <p className="text-[9px] font-black uppercase text-primary tracking-widest">Binary Artifact</p>
                           <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-green-500" />
                              <span className="text-xs font-bold uppercase truncate">{form.resumeName}</span>
                           </div>
                        </div>
                     </div>
                  </div>

                  <div className="space-y-4 pt-6 border-t border-primary/10">
                     <div className="flex items-start gap-4">
                        <Checkbox 
                          id="consent-agreement" 
                          checked={form.consent.agreement} 
                          onCheckedChange={c => setForm({...form, consent: {...form.consent, agreement: !!c}})} 
                        />
                        <Label htmlFor="consent-agreement" className="text-[9px] font-black uppercase leading-tight cursor-pointer">
                           I authorize APN WebWorks to clinically process my identity node and artifacts for recruitment orchestration.
                        </Label>
                     </div>
                     <div className="flex items-start gap-4">
                        <Checkbox 
                          id="consent-privacy" 
                          checked={form.consent.privacy} 
                          onCheckedChange={c => setForm({...form, consent: {...form.consent, privacy: !!c}})} 
                        />
                        <Label htmlFor="consent-privacy" className="text-[9px] font-black uppercase leading-tight cursor-pointer">
                           I accept the Corporate Privacy Mesh and data retention protocols.
                        </Label>
                     </div>
                     <div className="flex items-start gap-4">
                        <Checkbox 
                          id="consent-terms" 
                          checked={form.consent.terms} 
                          onCheckedChange={c => setForm({...form, consent: {...form.consent, terms: !!c}})} 
                        />
                        <Label htmlFor="consent-terms" className="text-[9px] font-black uppercase leading-tight cursor-pointer">
                           All provided professional data is accurate and verified.
                        </Label>
                     </div>
                     <div className="flex items-start gap-4">
                        <Checkbox 
                          id="consent-cookies" 
                          checked={form.consent.cookies} 
                          onCheckedChange={c => setForm({...form, consent: {...form.consent, cookies: !!c}})} 
                        />
                        <Label htmlFor="consent-cookies" className="text-[9px] font-black uppercase leading-tight cursor-pointer">
                           I agree to session-based tracking for application integrity.
                        </Label>
                     </div>
                  </div>
               </Card>
            </div>
         )}
      </div>

      <footer className="pt-10 border-t border-border/20 flex flex-col sm:flex-row justify-between items-center gap-8 shrink-0 bg-secondary/5 p-8 rounded-[3rem]">
        <div className="flex gap-4 w-full sm:w-auto">
          {step > 1 && (
            <Button variant="ghost" onClick={handleBack} className="flex-1 sm:flex-none gap-2 px-10 rounded-xl font-black uppercase text-[10px] tracking-widest h-14">
              <ChevronLeft className="w-5 h-5" /> Back
            </Button>
          )}
        </div>

        <div className="w-full sm:w-auto flex gap-4">
          {step < totalSteps ? (
            <Button 
              onClick={handleNext} 
              className="w-full sm:w-auto gap-4 px-16 md:px-24 h-16 rounded-2xl font-black uppercase text-xs tracking-widest shadow-2xl"
            >
              Continue Protocol <ChevronRight className="w-5 h-5" />
            </Button>
          ) : (
            <Button 
              onClick={handleFinalSubmit} 
              disabled={isProcessing === 'submit' || !validateStep(8)} 
              className="w-full sm:w-auto gap-4 px-16 md:px-32 h-16 rounded-[2rem] font-black uppercase text-sm tracking-widest shadow-[0_20px_50px_rgba(var(--primary),0.3)] bg-primary text-white group"
            >
              {isProcessing === 'submit' ? <Loader2 className="w-5 h-5 animate-spin" /> : <SendHorizontal className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />}
              Stabilize Application
            </Button>
          )}
        </div>
      </footer>
    </div>
  );
}