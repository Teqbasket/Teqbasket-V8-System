"use client";

import { useState, useEffect } from "react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { 
  Home, 
  Layout, 
  Cpu, 
  Save, 
  Loader2, 
  RefreshCcw, 
  Layers, 
  Zap, 
  Terminal, 
  RefreshCw, 
  Box, 
  Globe, 
  Users, 
  Briefcase,
  MousePointer2,
  Database,
  Smartphone,
  HelpCircle,
  ShieldCheck,
  Link as LinkIcon
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Badge } from "@/components/ui/badge";

const DEFAULT_HOMEPAGE = {
  heroBadge: "V8 Runtimes for Enterprise",
  heroTitle: "We manage your IT,",
  heroTitleAccent: "so you can manage your business.",
  heroSubtitle: "We engineer high-performance software ecosystems, automated cloud meshes, and digital asset marketplaces for the next era of scale.",
  heroPrimaryBtn: "Deploy Services",
  heroPrimaryLink: "/services",
  heroSecondaryBtn: "View Mesh",
  heroSecondaryLink: "/portfolio",
  
  helpTitle: "How Can We",
  helpAccent: "Help You?",
  helpSubtitle: "Select a protocol to initialize your journey through the high-performance V8 ecosystem.",
  helpCard1Title: "Discovery Session",
  helpCard1Desc: "Schedule a high-bandwidth architectural roadmap.",
  helpCard2Title: "Project Estimate",
  helpCard2Desc: "Synthesize a technical cost projection for your mesh.",
  helpCard3Title: "V8 Marketplace",
  helpCard3Desc: "Acquire production-grade kernels and UI systems.",
  helpCard4Title: "TEQ Assistant",
  helpCard4Desc: "Orchestrate your inquiry via agentic AI pipelines.",
  helpCard5Title: "Identity Mesh",
  helpCard5Desc: "Establish your professional profile in the V8 ecosystem.",

  bentoTitle: "Core",
  bentoAccent: "Ecosystem",
  bentoSubtitle: "A modular approach to high-performance technology infrastructure, built on distributed V8 isolates and zero-trust kernels.",
  
  toolsTitle: "Powered by",
  toolsAccent: "Modern Tools",
  toolsSubtitle: "We synchronize elite modern technologies into a high-performance ecosystem, ensuring absolute scalability and intelligence at the planetary edge.",
  
  servicesTitle: "Expert",
  servicesAccent: "Ecosystems",
  servicesSubtitle: "We provide a full spectrum of IT services tailored to modern enterprises, powered by our custom high-performance V8 runtime architecture.",
  
  solutionsTitle: "Unified",
  solutionsAccent: "Ecosystem",
  solutionsSubtitle: "We fuse website interfaces, high-propagation content engines, and secure relationship kernels into a singular runtime mesh.",
  
  strategyTitle: "Strategic",
  strategyAccent: "Synergy",
  strategySubtitle: "Our elite engineering clusters synchronize human strategy with automated ERP construction at the planetary edge.",

  infraTitle: "Planetary",
  infraAccent: "Scale",
  infraSubtitle: "A high-performance mesh of self-assembling UI kernels and adaptive layouts, built on high-concurrency V8 runtimes for planetary scale.",

  devCycleTitle: "Development",
  devCycleAccent: "Continuum",
  devCycleSubtitle: "Our circular methodology fuses UI/UX strategy with elite web and mobile engineering, ensuring a seamless data flow across the entire digital lifecycle.",
  
  toolchainTitle: "Toolchain",
  toolchainAccent: "Continuum",
  toolchainSubtitle: "High-performance localized authorship environments synchronized with global V8 clusters.",
  
  agentTitle: "Agentic",
  agentAccent: "Lifecycle",
  agentSubtitle: "Our AI agents orchestrate the entire development mesh, from initial inquiry to global propagation.",

  partnersTitle: "Recognized by",
  partnersAccent: "the Best",
  partnersSubtitle: "We are integrated with the world's most powerful technical ecosystems and infrastructure nodes.",

  industryTitle: "Solving IT Challenges",
  industryAccent: "Every Industry",
  industrySubtitle: "We engineer specialized technical kernels for mission-critical operations across 20 global industry verticals, every single day.",

  erpTitle: "Enterprise",
  erpAccent: "Mesh",
  erpSubtitle: "Our high-performance ERP kernels synchronize mission-critical business logic across your entire enterprise infrastructure.",

  marketplaceTitle: "Premium",
  marketplaceAccent: "Digital Assets",
  marketplaceSubtitle: "Production-hardened codebases, modular UI kernels, and pre-integrated AI pipelines ready for deployment."
};

export default function HomepageEditor() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: remoteData, isLoading: loading } = useDoc(settingsRef);
  
  const [content, setContent] = useState(DEFAULT_HOMEPAGE);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (remoteData) {
      setContent(prev => ({ ...prev, ...remoteData }));
    }
  }, [remoteData]);

  const handleSave = () => {
    if (!settingsRef) {
      toast({ title: "Database Error", description: "Could not establish connection.", variant: "destructive" });
      return;
    }
    setSaving(true);
    
    setDoc(settingsRef, { ...content, updatedAt: serverTimestamp() }, { merge: true })
      .then(() => {
        toast({ title: "Homepage Updated", description: "Global propagation complete. Changes are now live." });
      })
      .catch(e => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: settingsRef.path,
          operation: 'update',
          requestResourceData: content
        }));
      })
      .finally(() => setSaving(false));
  };

  const handleReset = () => {
    setContent(DEFAULT_HOMEPAGE);
    toast({ title: "Handshake Reset", description: "Editor nodes restored to system defaults." });
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
          <p className="text-muted-foreground animate-pulse font-mono text-xs uppercase tracking-widest">Syncing Homepage Kernel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold uppercase tracking-tight">Homepage Content Editor</h1>
          <p className="text-xs md:text-sm text-muted-foreground font-light">Manage the technical messaging and section headers of your V8 ecosystem.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={handleReset} disabled={saving} className="h-10 md:h-12 border-white/10 hover:bg-white/5">
            <RefreshCcw className="w-4 h-4 mr-2" /> Reset Defaults
          </Button>
          <Button onClick={handleSave} disabled={saving} className="bg-primary min-w-[140px] h-10 md:h-12 font-bold shadow-xl shadow-primary/20 uppercase tracking-widest text-xs">
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            Propagate Changes
          </Button>
        </div>
      </div>

      <Tabs defaultValue="hero" className="space-y-6">
        <ScrollArea className="w-full whitespace-nowrap bg-secondary/30 rounded-xl p-1 border border-white/5">
          <TabsList className="bg-transparent h-12 inline-flex">
            <TabsTrigger value="hero" className="gap-2 h-full"><Home className="w-4 h-4" /> Hero</TabsTrigger>
            <TabsTrigger value="help" className="gap-2 h-full"><HelpCircle className="w-4 h-4" /> Help Mesh</TabsTrigger>
            <TabsTrigger value="industry" className="gap-2 h-full"><Briefcase className="w-4 h-4" /> Industry Mesh</TabsTrigger>
            <TabsTrigger value="partners" className="gap-2 h-full"><Globe className="w-4 h-4" /> Global Mesh</TabsTrigger>
            <TabsTrigger value="erp" className="gap-2 h-full"><Layers className="w-4 h-4" /> ERP Mesh</TabsTrigger>
            <TabsTrigger value="bento" className="gap-2 h-full"><Box className="w-4 h-4" /> Bento Mesh</TabsTrigger>
            <TabsTrigger value="tools" className="gap-2 h-full"><Layers className="w-4 h-4" /> Modern Tools</TabsTrigger>
            <TabsTrigger value="services" className="gap-2 h-full"><Layout className="w-4 h-4" /> Services</TabsTrigger>
            <TabsTrigger value="solutions" className="gap-2 h-full"><Zap className="w-4 h-4" /> Solutions Flow</TabsTrigger>
            <TabsTrigger value="infra" className="gap-2 h-full"><Globe className="w-4 h-4" /> Global Infrastructure</TabsTrigger>
            <TabsTrigger value="strategy" className="gap-2 h-full"><Users className="w-4 h-4" /> Strategy Mesh</TabsTrigger>
            <TabsTrigger value="devcycle" className="gap-2 h-full"><RefreshCw className="w-4 h-4" /> Dev Continuum</TabsTrigger>
            <TabsTrigger value="toolchain" className="gap-2 h-full"><Terminal className="w-4 h-4" /> Toolchain Flow</TabsTrigger>
            <TabsTrigger value="agent" className="gap-2 h-full"><Cpu className="w-4 h-4" /> Agent Flow</TabsTrigger>
          </TabsList>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>

        <SectionEditor 
          value="hero" 
          title="Architectural Hero" 
          desc="The primary high-impact section at the fold." 
          icon={<Home className="w-5 h-5" />}
        >
          <div className="space-y-8">
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Dynamic Badge</Label>
              <Input value={content.heroBadge} onChange={e => setContent({...content, heroBadge: e.target.value})} />
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Primary Title</Label>
                <Input value={content.heroTitle} onChange={e => setContent({...content, heroTitle: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Accent Title</Label>
                <Input value={content.heroTitleAccent} onChange={e => setContent({...content, heroTitleAccent: e.target.value})} className="text-primary" />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Hero Mission Statement</Label>
              <Textarea value={content.heroSubtitle} onChange={e => setContent({...content, heroSubtitle: e.target.value})} rows={3} />
            </div>

            <div className="grid md:grid-cols-2 gap-8 pt-8 border-t border-white/5">
              <div className="space-y-6 p-6 bg-background/40 border border-white/5 rounded-2xl">
                 <h4 className="text-xs font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                    <MousePointer2 className="w-4 h-4" /> Primary CTA
                 </h4>
                 <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground">Button Label</Label>
                      <Input value={content.heroPrimaryBtn} onChange={e => setContent({...content, heroPrimaryBtn: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-2">
                         <LinkIcon className="w-3 h-3" /> Destination Path
                      </Label>
                      <Input value={content.heroPrimaryLink} onChange={e => setContent({...content, heroPrimaryLink: e.target.value})} className="font-mono text-xs" />
                    </div>
                 </div>
              </div>

              <div className="space-y-6 p-6 bg-background/40 border border-white/5 rounded-2xl">
                 <h4 className="text-xs font-bold uppercase tracking-widest text-accent flex items-center gap-2">
                    <MousePointer2 className="w-4 h-4" /> Secondary CTA
                 </h4>
                 <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground">Button Label</Label>
                      <Input value={content.heroSecondaryBtn} onChange={e => setContent({...content, heroSecondaryBtn: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-2">
                         <LinkIcon className="w-3 h-3" /> Destination Path
                      </Label>
                      <Input value={content.heroSecondaryLink} onChange={e => setContent({...content, heroSecondaryLink: e.target.value})} className="font-mono text-xs" />
                    </div>
                 </div>
              </div>
            </div>
          </div>
        </SectionEditor>

        <SectionEditor 
          value="help" 
          title="Help & Discovery" 
          desc="The entry-point matrix for user protocols." 
          icon={<HelpCircle className="w-5 h-5" />}
        >
          <div className="space-y-8">
            <StandardFields 
              titleField="helpTitle" accentField="helpAccent" subtitleField="helpSubtitle"
              content={content} setContent={setContent} 
            />
            
            <div className="pt-8 border-t border-white/5 space-y-6">
              <h4 className="text-sm font-bold uppercase tracking-[0.2em] text-primary">Protocol Grid Cards</h4>
              <div className="grid md:grid-cols-2 gap-8">
                <CardField 
                  num={1} title="Discovery Session" 
                  content={content} setContent={setContent} 
                />
                <CardField 
                  num={2} title="Project Estimate" 
                  content={content} setContent={setContent} 
                />
                <CardField 
                  num={3} title="V8 Marketplace" 
                  content={content} setContent={setContent} 
                />
                <CardField 
                  num={4} title="TEQ Assistant" 
                  content={content} setContent={setContent} 
                />
                <CardField 
                  num={5} title="Identity Mesh" 
                  content={content} setContent={setContent} 
                />
              </div>
            </div>
          </div>
        </SectionEditor>

        <SectionEditor 
          value="industry" 
          title="Industry Mesh" 
          desc="The 20-industry technical registry and 3D globe." 
          icon={<Briefcase className="w-5 h-5" />}
        >
          <StandardFields 
            titleField="industryTitle" accentField="industryAccent" subtitleField="industrySubtitle"
            content={content} setContent={setContent} 
          />
        </SectionEditor>

        <SectionEditor 
          value="partners" 
          title="Global Mesh" 
          desc="The scrolling marquee of technical partners." 
          icon={<Globe className="w-5 h-5" />}
        >
          <StandardFields 
            titleField="partnersTitle" accentField="partnersAccent" subtitleField="partnersSubtitle"
            content={content} setContent={setContent} 
          />
        </SectionEditor>

        <SectionEditor 
          value="erp" 
          title="ERP Mesh" 
          desc="The enterprise orchestration and business logic cycle." 
          icon={<Layers className="w-5 h-5" />}
        >
          <StandardFields 
            titleField="erpTitle" accentField="erpAccent" subtitleField="erpSubtitle"
            content={content} setContent={setContent} 
          />
        </SectionEditor>

        <SectionEditor 
          value="bento" 
          title="Bento Mesh" 
          desc="The modular core ecosystem feature grid." 
          icon={<Box className="w-5 h-5" />}
        >
          <StandardFields 
            titleField="bentoTitle" accentField="bentoAccent" subtitleField="bentoSubtitle"
            content={content} setContent={setContent} 
          />
        </SectionEditor>

        <SectionEditor 
          value="tools" 
          title="Modern Tools" 
          desc="The tech stack synchronization cycle." 
          icon={<Layers className="w-5 h-5" />}
        >
          <StandardFields 
            titleField="toolsTitle" accentField="toolsAccent" subtitleField="toolsSubtitle"
            content={content} setContent={setContent} 
          />
        </SectionEditor>

        <SectionEditor 
          value="services" 
          title="Services Catalog" 
          desc="The expertise overview and protocol inquiry block." 
          icon={<Layout className="w-5 h-5" />}
        >
          <StandardFields 
            titleField="servicesTitle" accentField="servicesAccent" subtitleField="servicesSubtitle"
            content={content} setContent={setContent} 
          />
        </SectionEditor>

        <SectionEditor 
          value="solutions" 
          title="Solutions Flow" 
          desc="The unified UI and CRM establishment mesh." 
          icon={<Zap className="w-5 h-5" />}
        >
          <StandardFields 
            titleField="solutionsTitle" accentField="solutionsAccent" subtitleField="solutionsSubtitle"
            content={content} setContent={setContent} 
          />
        </SectionEditor>

        <SectionEditor 
          value="infra" 
          title="Global Infrastructure" 
          desc="Planetary reach and edge node metrics." 
          icon={<Globe className="w-5 h-5" />}
        >
          <StandardFields 
            titleField="infraTitle" accentField="infraAccent" subtitleField="infraSubtitle"
            content={content} setContent={setContent} 
          />
        </SectionEditor>

        <SectionEditor 
          value="strategy" 
          title="Strategy Mesh" 
          desc="The collaborative synergy and logic synthesis mesh." 
          icon={<Users className="w-5 h-5" />}
        >
          <StandardFields 
            titleField="strategyTitle" accentField="strategyAccent" subtitleField="strategySubtitle"
            content={content} setContent={setContent} 
          />
        </SectionEditor>

        <SectionEditor 
          value="devcycle" 
          title="Dev Continuum" 
          desc="The circular cross-platform development lifecycle." 
          icon={<RefreshCw className="w-5 h-5" />}
        >
          <StandardFields 
            titleField="devCycleTitle" accentField="devCycleAccent" subtitleField="devCycleSubtitle"
            content={content} setContent={setContent} 
          />
        </SectionEditor>

        <SectionEditor 
          value="toolchain" 
          title="Toolchain Flow" 
          desc="Authorship, compilation, and mesh telemetry." 
          icon={<Terminal className="w-5 h-5" />}
        >
          <StandardFields 
            titleField="toolchainTitle" accentField="toolchainAccent" subtitleField="toolchainSubtitle"
            content={content} setContent={setContent} 
          />
        </SectionEditor>

        <SectionEditor 
          value="agent" 
          title="Agent Flow" 
          desc="Autonomous AI orchestration and propagation." 
          icon={<Cpu className="w-5 h-5" />}
        >
          <StandardFields 
            titleField="agentTitle" accentField="agentAccent" subtitleField="agentSubtitle"
            content={content} setContent={setContent} 
          />
        </SectionEditor>

      </Tabs>
    </div>
  );
}

function SectionEditor({ value, title, desc, icon, children }: { value: string, title: string, desc: string, icon: React.ReactNode, children: React.ReactNode }) {
  return (
    <TabsContent value={value} className="animate-in fade-in-50 duration-500 mt-0">
      <Card className="bg-secondary/10 border-white/5">
        <CardHeader className="border-b border-white/5 bg-white/5 py-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-2xl border border-primary/20 text-primary">
              {icon}
            </div>
            <div>
              <CardTitle className="text-xl uppercase tracking-tight">{title}</CardTitle>
              <CardDescription className="text-xs">{desc}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6 md:p-10">
          {children}
        </CardContent>
      </Card>
    </TabsContent>
  );
}

function StandardFields({ titleField, accentField, subtitleField, content, setContent }: any) {
  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Section Heading</Label>
          <Input 
            value={content[titleField]} 
            onChange={e => setContent({...content, [titleField]: e.target.value})} 
            placeholder="Main Title"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Accent Keyword</Label>
          <Input 
            value={content[accentField]} 
            onChange={e => setContent({...content, [accentField]: e.target.value})} 
            className="text-primary"
            placeholder="Accent Word"
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Section Subtitle</Label>
        <Textarea 
          value={content[subtitleField]} 
          onChange={e => setContent({...content, [subtitleField]: e.target.value})} 
          rows={3}
          placeholder="Supporting narrative for this section..."
        />
      </div>
      <div className="mt-8 p-6 bg-primary/5 border border-primary/20 rounded-2xl">
         <div className="flex items-center gap-2 text-primary mb-3">
            <Smartphone className="w-3 h-3" />
            <span className="text-[8px] uppercase font-bold tracking-widest">Registry Preview</span>
         </div>
         <div className="space-y-1">
            <p className="text-xl font-headline font-bold uppercase">{content[titleField]} <span className="text-primary">{content[accentField]}</span></p>
            <p className="text-[9px] text-muted-foreground leading-relaxed italic line-clamp-1">"{content[subtitleField]}"</p>
         </div>
      </div>
    </div>
  );
}

function CardField({ num, title, content, setContent }: any) {
  const titleKey = `helpCard${num}Title`;
  const descKey = `helpCard${num}Desc`;
  
  return (
    <div className="space-y-4 p-5 bg-background/40 border border-white/5 rounded-2xl">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-mono text-primary font-bold uppercase tracking-widest">Option_{num}</span>
        <Badge variant="outline" className="text-[8px] opacity-40">NODE_ISOLATE</Badge>
      </div>
      <div className="space-y-2">
        <Label className="text-[9px] uppercase font-bold text-muted-foreground">Protocol Title</Label>
        <Input 
          value={content[titleKey]} 
          onChange={e => setContent({...content, [titleKey]: e.target.value})} 
          placeholder={title}
          className="bg-secondary/20 h-9 text-xs"
        />
      </div>
      <div className="space-y-2">
        <Label className="text-[9px] uppercase font-bold text-muted-foreground">Description Node</Label>
        <Textarea 
          value={content[descKey]} 
          onChange={e => setContent({...content, [descKey]: e.target.value})} 
          rows={2}
          className="bg-secondary/20 text-xs"
        />
      </div>
    </div>
  );
}
