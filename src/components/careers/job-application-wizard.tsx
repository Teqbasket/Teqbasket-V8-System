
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
  SendHorizontal,
  HelpCircle,
  ShieldAlert,
  Search,
  Settings2,
  Lock,
  Target as TargetIcon,
  Eye,
  History,
  AlertTriangle,
  RefreshCw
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
import { submitApplication, retryNotifications } from '@/app/actions/career-ops';
import type { ManagedContentNode, VacancyQuestion, ScreeningQuestion } from '@/types/domain';
import { 
  Tooltip, 
  TooltipContent, 
  TooltipProvider, 
  TooltipTrigger,
  TooltipPortal
} from '@/components/ui/tooltip';
import { Checkbox } from '@/components/ui/checkbox';
import { storage } from '@/core/firebase/client';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { motion, AnimatePresence } from 'framer-motion';


const STORAGE_KEY_PREFIX = 'apn_job_app_';
const MAX_FILE_SIZE = 20 * 1024 * 1024; 

interface JobApplicationWizardProps {
  vacancy: ManagedContentNode;
  onSuccess?: () => void;
}

const FIELD_HINTS: Record<string, string> = {
  name: "Legal full name as it appears on official documents.",
  email: "Primary corporate or personal email node.",
  phone: "International format (+1...) for identity synchronization.",
  location: "Current primary residence node and timezone alignment.",
  experience: "Years of professional engineering or orchestration.",
  workMode: "Preferred operational environment for this mission.",
  skills: "Technical capabilities relevant to this specific role.",
  history: "Previous organizational contributions and professional milestones.",
  education: "Relevant degrees or technical certifications.",
  linkedin: "Your professional reputation mesh profile.",
  github: "Public code repository for technical discovery.",
  resume: "High-fidelity PDF artifact for clinical profile review.",
  screening: "Mandatory technical criteria for this specific role."
};

export function JobApplicationWizard({ vacancy, onSuccess }: JobApplicationWizardProps) {
  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const { toast } = useToast();
  const resumeInputRef = useRef<HTMLInputElement>(null);
  const [submissionResult, setSubmissionResult] = useState<any>(null);

  const [form, setForm] = useState<any>(() => {
    const storageKey = `${STORAGE_KEY_PREFIX}${vacancy.id}`;
    const saved = typeof window !== 'undefined' ? localStorage.getItem(storageKey) : null;
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        if (typeof window !== 'undefined') {
          localStorage.removeItem(storageKey);
        }
      }
    }
    return {
      name: '', email: '', phone: '', location: '', workMode: 'REMOTE',
      experience: '', skills: '', history: '', education: '',
      portfolioUrl: '', githubUrl: '', linkedinUrl: '',
      resumeUrl: '', resumeName: '', coverLetter: '',
      responses: {} as Record<string, any>,
      screeningResponses: {} as Record<string, string>,
      consent: {
        dataProcessing: false,
        privacyPolicy: false
      }
    };
  });

  const [screeningErrors, setScreeningErrors] = useState<Record<string, string>>({});
  const [uploadProgress, setUploadProgress] = useState(0);

  const storageKey = `${STORAGE_KEY_PREFIX}${vacancy.id}`;

  useEffect(() => {
    const handleBeforeUnload = () => {
      localStorage.setItem(storageKey, JSON.stringify(form));
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [form, storageKey]);

  const questions = vacancy.metadata?.questions || [];
  const screeningQuestions = vacancy.metadata?.screeningQuestions || [];
  const totalSteps = 8; 
  const progress = (step / totalSteps) * 100;

  const validateStep = (currentStep: number) => {
    switch (currentStep) {
      case 1: return !!(form.name.trim() && form.email.trim() && form.phone.trim());
      case 2: return !!(form.experience && form.skills.trim());
      case 3: return !!(form.history.trim());
      case 4: 
        const errors: Record<string, string> = {};
        let isValid = true;
        screeningQuestions.forEach(q => {
          const resp = form.screeningResponses[q.id];
          if (q.required && !resp) {
             isValid = false;
             errors[q.id] = 'Response node required.';
          } else if (q.expectedAnswer && resp && resp !== q.expectedAnswer) {
             isValid = false;
             errors[q.id] = q.helpText || "Specific criteria required.";
          }
        });
        setScreeningErrors(errors);
        return isValid;
      case 5: return questions.every(q => !q.required || form.responses[q.id]);
      case 7: return !!form.resumeUrl;
      case 8: return form.consent.dataProcessing && form.consent.privacyPolicy;
      default: return true;
    }
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(prev => {
        const nextStep = Math.min(prev + 1, totalSteps);
        localStorage.setItem(storageKey, JSON.stringify(form));
        return nextStep;
      });
    } else {
      if (step !== 4) toast({ variant: "destructive", title: "Validation Sentinel", description: "Mandatory registry nodes required." });
    }
  };

  const handleBack = () => {
    setStep(prev => {
      const newStep = Math.max(prev - 1, 1);
      localStorage.setItem(storageKey, JSON.stringify(form));
      return newStep;
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !storage) return;

    if (file.size > MAX_FILE_SIZE) {
      toast({ variant: "destructive", title: "Scale Violation", description: "Node exceeds 20MB technical boundary." });
      return;
    }

    setIsProcessing('upload');
    const timestamp = Date.now();
    const safeName = file.name.replace(/[^a-z0-9.]/gi, '_').toLowerCase();
    const storagePath = `applications/resumes/${timestamp}_${safeName}`;
    const storageRef = ref(storage, storagePath);
    
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on('state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setUploadProgress(Math.round(progress));
      },
      (error) => {
        setIsProcessing(null);
        setUploadProgress(0);
        toast({ variant: "destructive", title: "Propagation Failed", description: error.message });
      },
      async () => {
        const url = await getDownloadURL(uploadTask.snapshot.ref);
        setForm((prev: any) => ({ ...prev, resumeUrl: url, resumeName: file.name }));
        setIsProcessing(null);
        setUploadProgress(0);
        toast({ title: "Artifact Stabilized", description: "Binary node established in registry." });
      }
    );
  };

  const handleFinalSubmit = async () => {
    setIsProcessing('submit');
    try {
      const result = await submitApplication({
        ...form,
        vacancyId: vacancy.id,
        vacancyTitle: vacancy.title,
        screeningPassed: Object.keys(screeningErrors).length === 0
      });

      setSubmissionResult(result);

      if (result.success) {
        localStorage.removeItem(storageKey);
        toast({ title: "Application Stabilized", description: `Registry ID: ${result.applicationId}` });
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
  
    const handleRetry = async () => {
    if (!submissionResult?.applicationId) return;
    setIsProcessing('retry');
    try {
      const result = await retryNotifications(submissionResult.applicationId);
      setSubmissionResult((prev: any) => ({ ...prev, notificationStatus: result.notificationStatus }));
      if (result.success) {
        toast({ title: "Notification Resent", description: "Successfully triggered notification sequence." });
      } else {
        toast({ variant: "destructive", title: "Retry Failed", description: result.error });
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
    { label: 'History', icon: History },
    { label: 'Screening', icon: ShieldCheck },
    { label: 'Questions', icon: ClipboardCheck },
    { label: 'Links', icon: LinkIcon },
    { label: 'Artifacts', icon: FileText },
    { label: 'Review', icon: Eye }
  ];

  const renderFieldLabel = (label: string, fieldKey: string, helpText?: string, required = false) => (
    <div className="flex items-center gap-2 mb-2 ml-1">
      <Label className="text-[10px] font-black uppercase tracking-widest">
        {label} {required && <span className="text-primary">*</span>}
      </Label>
      <Tooltip>
        <TooltipTrigger asChild>
           <button type="button" className="text-muted-foreground/40 hover:text-primary transition-colors outline-none focus:text-primary">
              <HelpCircle className="w-3.5 h-3.5" />
           </button>
        </TooltipTrigger>
        <TooltipPortal>
          <TooltipContent className="z-[300] max-w-[240px] bg-background/95 backdrop-blur-xl border border-primary/20 p-4 rounded-2xl shadow-2xl">
             <p className="text-[10px] font-bold leading-relaxed uppercase tracking-wide">
                {helpText || FIELD_HINTS[fieldKey] || "Enter valid technical data for registry synchronization."}
             </p>
          </TooltipContent>
        </TooltipPortal>
      </Tooltip>
    </div>
  );

  if (submissionResult?.success) {
    return (
      <div className="flex flex-col items-center justify-center h-full max-w-2xl mx-auto text-center space-y-8 py-20 animate-fade-in-up">
        <CheckCircle2 className="w-24 h-24 text-green-500 animate-scale-in" />
        <div className="space-y-4">
          <h2 className="text-4xl font-black tracking-tighter uppercase font-headline">Application Received</h2>
          <p className="text-lg text-muted-foreground max-w-md mx-auto">
            Your application for the <strong>{vacancy.title}</strong> role has been successfully submitted.
          </p>
          <p className="text-sm font-mono bg-secondary px-4 py-2 rounded-lg inline-block">
            Reference ID: {submissionResult.applicationId}
          </p>
        </div>

        <div className="w-full pt-8 mt-8 border-t border-border/20">
          <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-4">Notification Status</h3>
          <div className="flex items-center justify-center gap-4 p-4 rounded-lg bg-secondary/50 border border-border/20">
            {submissionResult.notificationStatus === 'sent' && (
              <>
                <CheckCircle2 className="w-6 h-6 text-green-500" />
                <p className="font-bold uppercase text-sm">Confirmation & HR emails sent.</p>
              </>
            )}
            {submissionResult.notificationStatus === 'failed' && (
              <>
                <AlertTriangle className="w-6 h-6 text-destructive" />
                <p className="font-bold uppercase text-sm text-destructive">Notification delivery failed.</p>
              </>
            )}
            {submissionResult.notificationStatus === 'pending' && (
              <>
                <Loader2 className="w-6 h-6 animate-spin" />
                <p className="font-bold uppercase text-sm">Sending notifications...</p>
              </>
            )}
            
            {submissionResult.notificationStatus === 'failed' && (
                <Button onClick={handleRetry} disabled={isProcessing === 'retry'} size="sm" className="gap-2">
                    {isProcessing === 'retry' ? <Loader2 className="w-4 h-4 animate-spin"/> : <RefreshCw className="w-4 h-4"/>}
                    Retry
                </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <TooltipProvider delayDuration={100}>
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
                  <div className="space-y-1">
                      {renderFieldLabel('Legal Full Name', 'name', undefined, true)}
                      <div className="relative group">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-all" />
                        <Input placeholder="Registry Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="pl-12 h-14 rounded-xl bg-secondary/5 border-border/50" />
                      </div>
                  </div>
                  <div className="space-y-1">
                      {renderFieldLabel('Contact Email', 'email', undefined, true)}
                      <div className="relative group">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-all" />
                        <Input type="email" placeholder="name@email.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="pl-12 h-14 rounded-xl bg-secondary/5 border-border/50" />
                      </div>
                  </div>
                  <div className="space-y-1">
                      {renderFieldLabel('Phone Node', 'phone', undefined, true)}
                      <div className="relative group">
                        <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-all" />
                        <Input placeholder="+1 (000) 000-0000" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="pl-12 h-14 rounded-xl bg-secondary/5 border-border/50" />
                      </div>
                  </div>
                  <div className="space-y-1">
                      {renderFieldLabel('Location / Timezone', 'location')}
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
                  <div className="space-y-1">
                      {renderFieldLabel('Experience Tier', 'experience', undefined, true)}
                      <Select value={form.experience} onValueChange={v => setForm({...form, experience: v})}>
                        <SelectTrigger className="h-14 rounded-xl bg-secondary/5 border-border/50 px-6"><SelectValue placeholder="Select Level" /></SelectTrigger>
                        <SelectContent className="rounded-xl">
                            <SelectItem value="ENTRY">ENTRY (0-2 YEARS)</SelectItem>
                            <SelectItem value="INTERMEDIATE">INTERMEDIATE (2-5 YEARS)</SelectItem>
                            <SelectItem value="SENIOR">SENIOR (5-8 YEARS)</SelectItem>
                            <SelectItem value="EXPERT">EXPERT (8+ YEARS)</SelectItem>
                        </SelectContent>
                      </Select>
                  </div>
                  <div className="space-y-1">
                      {renderFieldLabel('Work Mesh', 'workMode', undefined, true)}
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
                <div className="space-y-1">
                  {renderFieldLabel('Skill Mesh', 'skills', undefined, true)}
                  <Textarea 
                    placeholder="e.g. React, Node.js, Firebase (comma separated)" 
                    value={form.skills} 
                    onChange={e => setForm({...form, skills: e.target.value})}
                    className="min-h-[120px] rounded-2xl p-6 text-sm"
                  />
                </div>
            </div>
          )}

          {step === 3 && (
              <div className="space-y-8 animate-fade-in-up">
                <div className="space-y-1">
                    {renderFieldLabel('Professional History', 'history', undefined, true)}
                    <Textarea 
                    placeholder="Outline your recent technical contributions..." 
                    value={form.history} 
                    onChange={e => setForm({...form, history: e.target.value})}
                    className="min-h-[180px] rounded-[2.5rem] p-8 text-sm leading-relaxed"
                    />
                </div>
                <div className="space-y-1">
                    {renderFieldLabel('Education', 'education')}
                    <Textarea 
                    placeholder="Degrees or certifications..." 
                    value={form.education} 
                    onChange={e => setForm({...form, education: e.target.value})}
                    className="min-h-[120px] rounded-[2.5rem] p-8 text-sm leading-relaxed bg-secondary/5"
                    />
                </div>
              </div>
          )}

          {step === 4 && (
            <div className="space-y-10 animate-fade-in-up">
               {screeningQuestions.length === 0 ? (
                  <div className="py-24 text-center space-y-6">
                    <Info className="w-12 h-12 text-primary/20 mx-auto" />
                    <p className="text-sm font-black uppercase tracking-widest opacity-40">No additional screening required for this node.</p>
                    <Button onClick={handleNext} variant="outline" className="rounded-xl">Advance Protocol</Button>
                  </div>
               ) : (
                 <div className="grid grid-cols-1 gap-8">
                    <div className="p-6 bg-primary/5 rounded-[2.5rem] border border-primary/20 flex gap-4">
                       <ShieldCheck className="w-6 h-6 text-primary shrink-0" />
                       <p className="text-xs font-bold text-primary uppercase tracking-widest leading-relaxed">
                          The following technical screening nodes are mandatory for this role. Accuracy is paramount for identity verification.
                       </p>
                    </div>

                    {screeningQuestions.map((q: VacancyQuestion, idx: number) => (
                      <div key={q.id} className="space-y-4 animate-fade-in-up" style={{ animationDelay: `${idx * 100}ms` }}>
                         <div className="flex items-center gap-3">
                            {renderFieldLabel(q.label, `screening-${q.id}`, q.helpText, q.required)}
                         </div>

                         {q.type === 'YES_NO' ? (
                            <div className="flex bg-secondary/30 p-1.5 rounded-2xl border border-border/40 w-fit">
                               <button 
                                 type="button"
                                 onClick={() => setForm({ ...form, screeningResponses: { ...form.screeningResponses, [q.id]: 'YES' } })}
                                 className={cn(
                                   "px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                                   form.screeningResponses[q.id] === 'YES' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/50"
                                 )}
                               >
                                  Yes
                               </button>
                               <button 
                                 type="button"
                                 onClick={() => setForm({ ...form, screeningResponses: { ...form.screeningResponses, [q.id]: 'NO' } })}
                                 className={cn(
                                   "px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                                   form.screeningResponses[q.id] === 'NO' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/50"
                                 )}
                               >
                                  No
                               </button>
                            </div>
                         ) : (
                            <Input 
                              value={form.screeningResponses[q.id] || ''} 
                              onChange={e => setForm({ ...form, screeningResponses: { ...form.screeningResponses, [q.id]: e.target.value } })}
                              className="h-14 rounded-2xl bg-secondary/10"
                              placeholder="Type response..."
                            />
                         )}

                         <AnimatePresence>
                           {screeningErrors[q.id] && (
                             <motion.div 
                               initial={{ height: 0, opacity: 0 }}
                               animate={{ height: 'auto', opacity: 1 }}
                               exit={{ height: 0, opacity: 0 }}
                               className="p-4 bg-destructive/10 border border-destructive/30 rounded-xl flex items-center gap-3"
                             >
                                <ShieldAlert className="w-4 h-4 text-destructive" />
                                <p className="text-[10px] font-bold text-destructive uppercase tracking-widest leading-relaxed">
                                   {screeningErrors[q.id]}
                                </p>
                             </motion.div>
                           )}
                         </AnimatePresence>
                      </div>
                    ))}
                 </div>
               )}
            </div>
          )}

          {step === 5 && (
            <div className="space-y-10 animate-fade-in-up">
               {questions.length === 0 ? (
                 <div className="py-24 text-center space-y-6">
                    <Info className="w-12 h-12 text-primary/20 mx-auto" />
                    <p className="text-sm font-black uppercase tracking-widest opacity-40">No role-specific questions resolved.</p>
                    <Button onClick={handleNext} variant="outline" className="rounded-xl">Advance Protocol</Button>
                 </div>
               ) : (
                 <div className="grid grid-cols-1 gap-10">
                    {questions.map((q: VacancyQuestion, idx: number) => (
                      <div key={q.id} className="space-y-4 animate-fade-in-up" style={{ animationDelay: `${idx * 100}ms` }}>
                         <div className="flex items-center gap-3">
                            {renderFieldLabel(q.label, `q-${q.id}`, q.helpText, q.required)}
                         </div>

                         {q.type === 'SHORT_TEXT' && (
                            <Input 
                              value={form.responses[q.id] || ''} 
                              onChange={e => setForm({ ...form, responses: { ...form.responses, [q.id]: e.target.value } })}
                              className="h-12 rounded-xl bg-secondary/5"
                            />
                         )}

                         {q.type === 'LONG_TEXT' && (
                            <Textarea 
                              value={form.responses[q.id] || ''} 
                              onChange={e => setForm({ ...form, responses: { ...form.responses, [q.id]: e.target.value } })}
                              className="min-h-[120px] rounded-2xl"
                            />
                         )}

                         {q.type === 'SINGLE_CHOICE' && (
                            <Select value={form.responses[q.id] || ''} onValueChange={v => setForm({ ...form, responses: { ...form.responses, [q.id]: v } })}>
                               <SelectTrigger className="h-12 rounded-xl bg-secondary/5">
                                  <SelectValue placeholder="Select Option" />
                               </SelectTrigger>
                               <SelectContent className="rounded-xl">
                                  {q.options?.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                               </SelectContent>
                            </Select>
                         )}

                         {q.type === 'MULTIPLE_CHOICE' && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-6 bg-secondary/5 rounded-2xl border border-border/50">
                               {q.options?.map(opt => {
                                 const current = form.responses[q.id] || [];
                                 const isChecked = current.includes(opt);
                                 return (
                                   <div key={opt} className="flex items-center gap-3">
                                      <Checkbox 
                                        id={`${q.id}-${opt}`}
                                        checked={isChecked} 
                                        onCheckedChange={(c: any) => {
                                          const next = c ? [...current, opt] : current.filter((o: string) => o !== opt);
                                          setForm({ ...form, responses: { ...form.responses, [q.id]: next } });
                                        }}
                                      />
                                      <Label htmlFor={`${q.id}-${opt}`} className="text-[10px] font-bold uppercase cursor-pointer">{opt}</Label>
                                   </div>
                                 );
                               })}
                            </div>
                         )}

                         {q.type === 'FILE_LINK' && (
                            <div className="relative">
                               <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40" />
                               <Input 
                                 placeholder="Paste URL endpoint..." 
                                 value={form.responses[q.id] || ''} 
                                 onChange={e => setForm({ ...form, responses: { ...form.responses, [q.id]: e.target.value } })}
                                 className="pl-12 h-12 rounded-xl bg-secondary/5 font-mono text-xs"
                               />
                            </div>
                         )}
                      </div>
                    ))}
                 </div>
               )}
            </div>
          )}

          {step === 6 && (
              <div className="space-y-8 animate-fade-in-up">
                <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-1">
                      {renderFieldLabel('LinkedIn Profile', 'linkedin')}
                      <div className="relative group">
                          <Linkedin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-all" />
                          <Input placeholder="https://linkedin.com/in/username" value={form.linkedinUrl} onChange={e => setForm({...form, linkedinUrl: e.target.value})} className="pl-12 h-14 rounded-xl bg-secondary/5 border-border/50" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      {renderFieldLabel('GitHub / Code Mesh', 'github')}
                      <div className="relative group">
                          <Github className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-all" />
                          <Input placeholder="https://github.com/username" value={form.githubUrl} onChange={e => setForm({...form, githubUrl: e.target.value})} className="pl-12 h-14 rounded-xl bg-secondary/5 border-border/50" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      {renderFieldLabel('Portfolio Endpoint', 'portfolioUrl')}
                      <div className="relative group">
                          <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-all" />
                          <Input placeholder="https://www.yourportfolio.com" value={form.portfolioUrl} onChange={e => setForm({...form, portfolioUrl: e.target.value})} className="pl-12 h-14 rounded-xl bg-secondary/5 border-border/50" />
                      </div>
                    </div>
                </div>
              </div>
          )}

          {step === 7 && (
              <div className="space-y-8 animate-fade-in-up">
                <div className="space-y-4">
                    {renderFieldLabel('Professional Resume (PDF Only)', 'resume', undefined, true)}
                    <div 
                      onClick={() => !isProcessing && resumeInputRef.current?.click()}
                      className={cn(
                        "p-12 border-2 border-dashed rounded-[3rem] text-center transition-all duration-500 cursor-pointer relative overflow-hidden",
                        form.resumeUrl ? "bg-green-500/5 border-green-500/20" : "bg-secondary/5 border-border/40 hover:border-primary/40 hover:bg-secondary/10"
                      )}
                    >
                      {isProcessing === 'upload' ? (
                        <div className="flex flex-col items-center gap-4 animate-pulse">
                            <Loader2 className="w-12 h-12 animate-spin text-primary" />
                            <div className="w-64 space-y-2">
                               <Progress value={uploadProgress} className="h-1" />
                               <p className="text-[10px] font-black uppercase tracking-widest">Propagating Node: {uploadProgress}%</p>
                            </div>
                        </div>
                      ) : form.resumeUrl ? (
                        <div className="flex flex-col items-center gap-4 animate-scale-in">
                            <CheckCircle2 className="w-12 h-12 text-green-500" />
                            <div className="space-y-1">
                              <p className="text-sm font-black uppercase">{form.resumeName}</p>
                              <p className="text-[10px] font-bold text-muted-foreground uppercase opacity-60">Verified Artifact</p>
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

                <div className="space-y-1">
                    {renderFieldLabel('Cover Narrative', 'coverLetter')}
                    <Textarea 
                      placeholder="Introduce yourself to our orchestrators..." 
                      value={form.coverLetter} 
                      onChange={e => setForm({...form, coverLetter: e.target.value})}
                      className="min-h-[150px] rounded-[2.5rem] p-8 text-sm leading-relaxed bg-secondary/5"
                    />
                </div>
              </div>
          )}

          {step === 8 && (
              <div className="space-y-10 animate-fade-in-up">
                <Card className="border-none bg-primary/5 border-2 border-primary/20 rounded-[3rem] p-10 space-y-8">
                    <div className="flex items-center gap-4 border-b border-primary/10 pb-6">
                      <TargetIcon className="w-8 h-8 text-primary" />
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
                            <p className="text-sm font-black uppercase">{form.experience?.replace('_', ' ')} • {form.workMode}</p>
                          </div>
                      </div>
                      <div className="space-y-6">
                          <div className="space-y-1">
                            <p className="text-[9px] font-black uppercase text-primary tracking-widest">Target Vacancy</p>
                            <p className="text-lg font-black uppercase text-primary">{vacancy.title}</p>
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
                          <Checkbox id="consent-1" checked={form.consent.dataProcessing} onCheckedChange={(c:any) => setForm({...form, consent: { ...form.consent, dataProcessing: !!c }})} />
                          <Label htmlFor="consent-1" className="text-[9px] font-black uppercase leading-tight cursor-pointer">I authorize APN WebWorks to clinically process my identity node for recruitment.</Label>
                      </div>
                      <div className="flex items-start gap-4">
                          <Checkbox id="consent-2" checked={form.consent.privacyPolicy} onCheckedChange={(c:any) => setForm({...form, consent: { ...form.consent, privacyPolicy: !!c }})} />
                          <Label htmlFor="consent-2" className="text-[9px] font-black uppercase leading-tight cursor-pointer">I accept the Corporate Privacy Mesh and data retention protocols.</Label>
                      </div>
                    </div>
                </Card>
              </div>
          )}
        </div>

        <footer className="pt-10 border-t border-border/10 flex flex-col sm:flex-row justify-between items-center gap-8 shrink-0 bg-secondary/5 p-8 rounded-[3rem]">
          <div className="flex gap-4 w-full sm:w-auto">
            {step > 1 && (
              <Button variant="ghost" onClick={handleBack} className="flex-1 sm:flex-none gap-2 px-10 rounded-xl font-black uppercase text-[10px] h-14">
                <ChevronLeft className="w-5 h-5" /> Back
              </Button>
            )}
          </div>

          <div className="w-full sm:w-auto flex gap-4">
            {step < totalSteps ? (
              <Button 
                onClick={handleNext} 
                className={cn(
                  "w-full sm:w-auto gap-4 px-16 md:px-24 h-16 rounded-2xl font-black uppercase text-xs tracking-widest shadow-2xl transition-all",
                  !validateStep(step) && "opacity-50 grayscale cursor-not-allowed"
                )}
              >
                Continue Protocol <ChevronRight className="w-5 h-5" />
              </Button>
            ) : (
              <Button onClick={handleFinalSubmit} disabled={isProcessing !== null || !form.consent.dataProcessing || !form.consent.privacyPolicy} className="w-full sm:w-auto gap-4 px-16 md:px-32 h-16 rounded-[2rem] font-black uppercase text-sm tracking-widest shadow-[0_20px_50px_rgba(var(--primary),0.3)] bg-primary text-white group">
                {isProcessing === 'submit' ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <SendHorizontal className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />}
                Stabilize Application
              </Button>
            )}
          </div>
        </footer>
      </div>
    </TooltipProvider>
  );
}
