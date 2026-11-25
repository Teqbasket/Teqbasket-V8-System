'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { 
  FileText, 
  Plus, 
  Search, 
  Code, 
  Eye, 
  Send, 
  Save, 
  Trash2, 
  Loader2, 
  CheckCircle2, 
  Layers, 
  Info,
  X,
  Zap,
  Monitor,
  Smartphone,
  ChevronRight,
  MoreVertical,
  ChevronLeft,
  Clock,
  Copy,
  Layout,
  Archive,
  Terminal,
  Settings2,
  Sparkles,
  Link as LinkIcon,
  ImageIcon,
  Type,
  MousePointer2,
  ShieldCheck,
  Target,
  RotateCcw,
  ShieldAlert
} from 'lucide-react';
import Editor from 'react-simple-code-editor';
import Prism from 'prismjs';

// --- PRISM GLOBAL STABILIZATION ---
if (typeof window !== 'undefined') {
  window.Prism = window.Prism || Prism;
}

import 'prismjs/components/prism-markup';
import 'prismjs/themes/prism-tomorrow.css';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { 
  stabilizeNewsletterTemplate, 
  testNewsletterDispatch, 
  purgeNewsletterTemplate, 
  duplicateNewsletterTemplate 
} from '@/app/actions/newsletter-templates';
import { parseTemplate, getSampleTemplateContext } from '@/lib/template-parser';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format } from 'date-fns';
import { EmptyState } from '@/components/shared/empty-state';
import { Switch } from '@/components/ui/switch';
import { where } from 'firebase/firestore';

/**
 * APN Newsletter Template Hub - STABILIZED v5.6
 * 
 * Orchestrates technical communication blueprints with source editing and multi-device preview.
 * FIXED: Resolved icon hallucination (ShieldX -> ShieldAlert).
 */

const MERGE_VARIABLES = [
  { key: 'name', label: 'Recipient Name' },
  { key: 'client_name', label: 'Entity Hub' },
  { key: 'project_name', label: 'Production Title' },
  { key: 'unsubscribe_url', label: 'Compliance Link' },
];

const CATEGORIES = [
  { id: 'MARKETING', label: 'Marketing Dispatch' },
  { id: 'OPERATIONAL', label: 'Operational Sync' },
  { id: 'NEWSLETTER', label: 'Periodic Intelligence' },
  { id: 'SECURITY', label: 'Security Handshake' }
];

const DEFAULT_HTML_BLUEPRINT = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 0; background-color: #f8fafc; }
    .container { max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 24px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1); }
    .header { background-color: #082A52; padding: 40px; text-align: center; }
    .header h1 { color: #ffffff; margin: 0; font-size: 24px; font-weight: 900; letter-spacing: -0.025em; text-transform: uppercase; }
    .content { padding: 40px; }
    .content h2 { color: #082A52; font-size: 22px; margin-top: 0; }
    .content p { color: #475569; font-size: 16px; line-height: 1.6; }
    .btn-container { margin: 40px 0; text-align: center; }
    .btn { background-color: #0dafbe; color: #ffffff; padding: 16px 32px; border-radius: 12px; text-decoration: none; font-weight: 800; font-size: 14px; text-transform: uppercase; letter-spacing: 0.1em; display: inline-block; }
    .footer { padding: 32px; background-color: #f8fafc; border-top: 1px solid #e2e8f0; text-align: center; }
    .footer p { font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.1em; margin: 0; }
    @media only screen and (max-width: 600px) {
      .container { margin: 0; border-radius: 0; width: 100% !important; }
      .content { padding: 30px 20px; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>APN Business OS</h1>
    </div>
    <div class="content">
      <p style="color: #0dafbe; font-size: 12px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px;">Technical Dispatch</p>
      <h2>Greetings {{name}},</h2>
      <p>This is a high-fidelity communication node from the APN Business OS mesh. We are currently synchronizing project intelligence for {{project_name}}.</p>
      
      <div class="btn-container">
        <a href="https://www.apnwebworks.ca/dashboard" class="btn">Initialize Hub Access</a>
      </div>

      <p>Our orchestrators are standing by for your next technical discovery cycle.</p>
    </div>
    <div class="footer">
      <p>© 2025 APN WebWorks Global • <a href="{{unsubscribe_url}}" style="color: #082A52; text-decoration: underline;">Unsubscribe</a></p>
    </div>
  </div>
</body>
</html>`;

export default function TemplateManager() {
  const { user } = useUser();
  const { toast } = useToast();
  const { hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  
  const canManage = hasPermission(APN_PERMISSIONS.NEWSLETTER_TEMPLATES_MANAGE);

  const { data: templates, loading } = useQueryMesh<NewsletterTemplate>('newsletterTemplates', [], 100, canManage);

  const [form, setForm] = useState({
    id: '',
    name: '',
    subject: '',
    htmlContent: '',
    textContent: '', // Preheader / Preview Text
    category: 'MARKETING',
    isActive: true
  });

  const activeTemplate = useMemo(() => 
    templates.find(t => t.id === activeTemplateId), 
    [templates, activeTemplateId]
  );

  useEffect(() => {
    if (activeTemplate) {
      setForm({
        id: activeTemplate.id,
        name: activeTemplate.name || '',
        subject: activeTemplate.subject || '',
        htmlContent: activeTemplate.htmlContent || '',
        textContent: activeTemplate.textContent || '',
        category: activeTemplate.category || 'MARKETING',
        isActive: activeTemplate.isActive ?? true
      });
    } else if (activeTemplateId === 'new') {
      setForm({
        id: '',
        name: 'New Newsletter Blueprint',
        subject: 'Corporate Intelligence: {{project_name}}',
        htmlContent: DEFAULT_HTML_BLUEPRINT,
        textContent: 'Greetings {{name}},\n\nThis is a high-fidelity communication from the APN Business OS.',
        category: 'MARKETING',
        isActive: true
      });
    }
  }, [activeTemplate, activeTemplateId]);

  const previewContext = useMemo(() => ({
    ...getSampleTemplateContext(),
    unsubscribe_url: 'https://www.apnwebworks.ca/unsubscribe/node'
  }), []);

  const renderedHtml = useMemo(() => 
    parseTemplate(form.htmlContent, previewContext), 
    [form.htmlContent, previewContext]
  );

  const handleSave = async () => {
    if (!user || !canManage) return;
    setIsProcessing('save');
    try {
      const result = await stabilizeNewsletterTemplate(user.uid, form);
      if (result.success) {
        toast({ title: "Blueprint Stabilized", description: "Node propagated to global registry." });
        if (activeTemplateId === 'new') setActiveTemplateId(result.id);
      } else {
        toast({ variant: "destructive", title: "Stabilization Failed", description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleDuplicate = async (id: string) => {
    if (!user || !canManage) return;
    setIsProcessing('duplicate');
    try {
      const result = await duplicateNewsletterTemplate(user.uid, id);
      if (result.success) {
        toast({ title: "Node Cloned", description: "New blueprint initialized in registry." });
        setActiveTemplateId(result.id);
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleTestSend = async () => {
    if (!user || !activeTemplateId || activeTemplateId === 'new' || !canManage) return;
    setIsProcessing('test');
    try {
      const result = await testNewsletterDispatch(user.uid, activeTemplateId, user.email!);
      if (result.success) {
        toast({ title: "Handshake Dispatched", description: `Test email sent to ${user.email}.` });
      } else {
        toast({ variant: "destructive", title: "Test Failed", description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handlePurge = async (id: string) => {
    if (!canManage) return;
    if (!confirm('Execute clinical removal of this blueprint node?')) return;
    setIsProcessing(id);
    try {
      const result = await purgeNewsletterTemplate(user!.uid, id);
      if (result.success) {
        toast({ title: "Node Purged" });
        if (activeTemplateId === id) setActiveTemplateId(null);
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const insertSnippet = (snippet: string) => {
    if (!canManage) return;
    setForm(prev => ({
      ...prev,
      htmlContent: prev.htmlContent + "\n" + snippet
    }));
    toast({ title: "Node Injected" });
  };

  const COMPONENT_SNIPPETS = [
    { label: 'Action Button', icon: MousePointer2, html: '<div class="btn-container"><a href="#" class="btn">Click Action Node</a></div>' },
    { label: 'Technical Image', icon: ImageIcon, html: '<img src="https://picsum.photos/seed/apn/600/400" alt="Technical Visualization" style="max-width: 100%; border-radius: 16px; margin: 20px 0;">' },
    { label: 'Content Paragraph', icon: Type, html: '<p style="color: #64748b; font-size: 15px; line-height: 1.6;">Enter technical narrative here...</p>' },
    { label: 'Registry ID Badge', icon: Target, html: '<span style="display: inline-block; background-color: #f1f5f9; color: #082A52; padding: 4px 10px; border-radius: 6px; font-size: 10px; font-weight: 800; text-transform: uppercase;">ID: 000412</span>' },
  ];

  if (!permissionsLoaded) return <div className="flex justify-center py-24"><Loader2 className="w-12 h-12 animate-spin text-primary" /></div>;

  if (!canManage) {
    return <EmptyState icon={ShieldAlert} title="Access Denied" description="Your identity node lacks permission to manage Newsletter Blueprints." />;
  }

  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col md:flex-row gap-4 md:gap-8 animate-fade-in-up">
      
      {/* 1. Sidebar: Blueprint Registry */}
      <Card className={cn(
        "w-full md:w-80 border-none glass-card flex flex-col shrink-0 overflow-hidden",
        activeTemplateId ? "hidden md:flex" : "flex"
      )}>
        <CardHeader className="p-4 md:p-6 border-b border-border/30 bg-secondary/5">
          <div className="flex items-center justify-between mb-4">
             <CardTitle className="text-xl font-black tracking-tight">Blueprints</CardTitle>
             <button 
              onClick={() => setActiveTemplateId('new')} 
              className="rounded-xl h-10 w-10 hover:bg-primary/10 hover:text-primary transition-all flex items-center justify-center bg-transparent border-none cursor-pointer"
             >
              <Plus className="w-5 h-5" />
             </button>
          </div>
          <div className="relative">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
             <Input 
              placeholder="Query Blueprints..." 
              className="pl-9 h-10 text-xs rounded-xl"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
             />
          </div>
        </CardHeader>
        <CardContent className="flex-1 p-2 md:p-3 space-y-1 overflow-y-auto custom-scrollbar">
           {loading ? (
             <div className="flex flex-col items-center justify-center p-12 space-y-4 opacity-40">
               <Loader2 className="w-6 h-6 animate-spin text-primary" />
               <p className="text-[8px] font-black uppercase tracking-widest">Syncing Mesh</p>
             </div>
           ) : templates.length === 0 && activeTemplateId !== 'new' ? (
             <div className="p-8 text-center space-y-4 opacity-40">
                <Layout className="w-8 h-8 mx-auto" />
                <p className="text-[9px] font-black uppercase tracking-widest leading-relaxed">No communication blueprints resolved.</p>
             </div>
           ) : templates.filter(t => t.name.toLowerCase().includes(searchQuery.toLowerCase())).map((t) => (
             <button
              key={t.id}
              onClick={() => setActiveTemplateId(t.id)}
              className={cn(
                "w-full text-left p-4 rounded-2xl transition-all flex items-center justify-between group relative",
                activeTemplateId === t.id ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" : "hover:bg-secondary/10"
              )}
             >
               <div className="flex items-center gap-4 min-w-0">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border",
                    activeTemplateId === t.id ? "bg-white/20 border-white/20" : "bg-primary/5 border-primary/10"
                  )}>
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">{t.name}</p>
                    <p className={cn("text-[9px] font-black uppercase tracking-widest opacity-60", activeTemplateId === t.id ? "text-white" : "text-muted-foreground")}>{t.category}</p>
                  </div>
               </div>
               <ChevronRight className={cn("w-4 h-4 opacity-0 group-hover:opacity-100 transition-all", activeTemplateId === t.id && "opacity-100 text-white")} />
             </button>
           ))}
        </CardContent>
      </Card>

      {/* 2. Main Workspace Mesh */}
      <div className={cn(
        "flex-1 flex flex-col gap-4 md:gap-8 min-w-0 transition-all",
        !activeTemplateId ? "hidden md:flex" : "flex"
      )}>
        {!activeTemplateId ? (
          <Card className="flex-1 border-none glass-card flex flex-col items-center justify-center space-y-6 opacity-40 p-12 text-center">
             <div className="w-24 h-24 bg-primary/10 rounded-[2.5rem] flex items-center justify-center">
                <Code className="w-12 h-12 text-primary" />
             </div>
             <div className="space-y-2">
                <p className="text-xl font-black uppercase tracking-widest">Select Architectural Blueprint</p>
                <p className="text-sm font-medium max-w-xs mx-auto">Or initialize a new template node to begin communication orchestration.</p>
             </div>
          </Card>
        ) : (
          <div className="flex-1 flex flex-col gap-4 md:gap-8">
            {/* Context Header */}
            <Card className="border-none glass-card p-4 md:p-6 flex flex-row items-center justify-between shadow-xl">
              <div className="flex items-center gap-2 md:gap-6 flex-1 min-w-0">
                 <button onClick={() => setActiveTemplateId(null)} className="p-2 rounded-xl hover:bg-secondary/10 transition-all group shrink-0">
                    <ChevronLeft className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-all" />
                 </button>
                 <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-3">
                       <h2 className="text-lg md:text-2xl font-black tracking-tight truncate">{form.name || 'Untitled Node'}</h2>
                       <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 uppercase font-black text-[8px] hidden sm:flex">{activeTemplate?.displayId || 'INITIALIZING'}</Badge>
                    </div>
                    <div className="flex items-center gap-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground">
                       <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Updated {activeTemplate?.updatedAt ? format(activeTemplate.updatedAt.toDate(), 'HH:mm') : 'Recently'}</span>
                       <span className="flex items-center gap-1.5 hidden sm:flex"><Zap className="w-3.5 h-3.5" /> {form.category} Protocol</span>
                    </div>
                 </div>
              </div>
              <div className="flex gap-2 md:gap-4 shrink-0">
                 {activeTemplateId !== 'new' && (
                   <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                         <Button variant="outline" className="rounded-xl h-10 w-10 md:h-11 md:w-11 p-0 border-border/50"><MoreVertical className="w-5 h-5" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-56 glass-card p-2 rounded-2xl" align="end">
                         <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-widest px-3 py-2 opacity-60">Mission Actions</DropdownMenuLabel>
                         <DropdownMenuItem onClick={() => handleDuplicate(activeTemplateId!)} className="rounded-xl gap-3 font-bold text-xs"><Copy className="w-4 h-4" /> Duplicate Node</DropdownMenuItem>
                         <DropdownMenuItem onClick={handleTestSend} className="rounded-xl gap-3 font-bold text-xs"><Send className="w-4 h-4" /> Test Handshake</DropdownMenuItem>
                         <DropdownMenuSeparator className="bg-border/30" />
                         <DropdownMenuItem onClick={() => handlePurge(activeTemplateId!)} className="rounded-xl gap-3 font-bold text-xs text-destructive"><Archive className="w-4 h-4" /> Archive Blueprint</DropdownMenuItem>
                      </DropdownMenuContent>
                   </DropdownMenu>
                 )}
                 <Button onClick={handleSave} disabled={isProcessing !== null} className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2 shadow-2xl px-6 md:px-10 h-10 md:h-11 bg-primary text-white">
                    {isProcessing === 'save' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                    <span className="hidden sm:inline">Stabilize Blueprint</span>
                    <span className="sm:hidden">Save</span>
                 </Button>
              </div>
            </Card>

            <div className="flex-1 grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-8 overflow-hidden min-h-0">
               {/* Orchestrator: Professional HTML Editor */}
               <Card className="border-none glass-card flex flex-col overflow-hidden shadow-2xl">
                  <header className="p-4 md:p-6 border-b border-border/30 bg-secondary/5 space-y-4">
                     <div className="flex items-center justify-between">
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                           <Terminal className="w-4 h-4" /> Code Orchestration
                        </h3>
                        <Badge variant="outline" className="text-[7px] font-mono opacity-40">MIME: text/html</Badge>
                     </div>
                     
                     <div className="flex flex-wrap gap-2">
                        {COMPONENT_SNIPPETS.map(snip => (
                           <button 
                            key={snip.label} 
                            onClick={() => insertSnippet(snip.html)}
                            className="px-3 py-1.5 bg-background border border-border/50 rounded-lg text-[8px] font-black uppercase tracking-widest text-muted-foreground hover:bg-primary/5 hover:text-primary hover:border-primary/40 transition-all flex items-center gap-2"
                           >
                             <snip.icon className="w-3 h-3" /> {snip.label}
                           </button>
                        ))}
                     </div>
                  </header>
                  <CardContent className="flex-1 p-0 flex flex-col overflow-hidden bg-gray-950 relative">
                     <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-10 min-h-0">
                        <Editor
                          value={form.htmlContent}
                          onValueChange={code => setForm(f => ({ ...f, htmlContent: code }))}
                          highlight={code => Prism.highlight(code, Prism.languages.markup, 'markup')}
                          padding={0}
                          className="font-mono text-sm leading-relaxed text-gray-300 focus:outline-none"
                          textareaClassName="focus:outline-none"
                          style={{
                             fontFamily: '"Source Code Pro", "Fira code", "Fira Mono", monospace',
                             minHeight: '100%'
                          }}
                        />
                     </div>

                     {/* Placeholder Quick-Bar */}
                     <div className="absolute bottom-0 left-0 right-0 p-4 bg-gray-900/80 backdrop-blur-md border-t border-white/5 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                           <Sparkles className="w-3.5 h-3.5 text-primary" />
                           <span className="text-[8px] font-black uppercase tracking-widest text-white/40">Variables</span>
                        </div>
                        <div className="flex gap-2 overflow-x-auto custom-scrollbar no-scrollbar">
                           {MERGE_VARIABLES.map(v => (
                              <button 
                                key={v.key} 
                                onClick={() => insertSnippet(`{{${v.key}}}`)}
                                className="px-2.5 py-1 bg-white/5 border border-white/10 rounded-md text-[8px] font-black text-white/60 hover:text-primary hover:bg-primary/10 hover:border-primary/30 transition-all uppercase whitespace-nowrap"
                              >
                                &#123;&#123;{v.key}&#125;&#125;
                              </button>
                           ))}
                        </div>
                     </div>
                  </CardContent>
               </Card>

               {/* Projection: Real-time Multi-Device Viewport */}
               <Card className="border-none glass-card flex flex-col overflow-hidden shadow-2xl">
                  <header className="p-4 md:p-6 border-b border-border/30 flex items-center justify-between bg-secondary/5">
                     <div className="flex items-center gap-6">
                        <h3 className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                           <Eye className="w-4 h-4" /> Projection Preview
                        </h3>
                        <div className="flex bg-background/80 p-1 rounded-xl border border-border/50">
                           <button 
                             onClick={() => setPreviewDevice('desktop')}
                             className={cn("p-1.5 rounded-lg transition-all", previewDevice === 'desktop' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/10")}
                           >
                             <Monitor className="w-3.5 h-3.5" />
                           </button>
                           <button 
                             onClick={() => setPreviewDevice('mobile')}
                             className={cn("p-1.5 rounded-lg transition-all", previewDevice === 'mobile' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/10")}
                           >
                             <Smartphone className="w-3.5 h-3.5" />
                           </button>
                        </div>
                     </div>
                     <Badge variant="outline" className="text-[7px] font-black bg-background border-primary/10">STABLE</Badge>
                  </header>
                  <CardContent className="flex-1 p-0 flex flex-col bg-secondary/20 relative items-center justify-center overflow-hidden">
                     <div className={cn(
                       "transition-all duration-700 mx-auto bg-white shadow-3xl overflow-hidden relative",
                       previewDevice === 'desktop' ? "w-full h-full" : "w-[375px] h-[667px] my-10 rounded-[3rem] border-[12px] border-gray-900 shadow-[0_40px_80px_rgba(0,0,0,0.4)]"
                     )}>
                        <iframe 
                          className="w-full h-full border-none"
                          title="Template Preview Mesh"
                          srcDoc={renderedHtml}
                        />
                        {previewDevice === 'mobile' && (
                          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-gray-900 rounded-b-3xl z-50 flex items-center justify-center">
                             <div className="w-8 h-1 bg-white/10 rounded-full" />
                          </div>
                        )}
                     </div>
                     <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-5 py-2.5 bg-background/90 backdrop-blur-xl rounded-full border border-border/50 shadow-2xl opacity-80 group hover:opacity-100 transition-opacity">
                        <p className="text-[8px] font-black uppercase tracking-[0.4em] text-primary flex items-center gap-2">
                           <ShieldCheck className="w-3 h-3" /> Registry Projection Synchronized
                        </p>
                     </div>
                  </CardContent>
                  
                  {/* Meta Configuration Ribbon */}
                  <footer className="p-4 md:p-6 border-t border-border/30 bg-secondary/5 flex flex-col gap-4">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                           <Label className="text-[8px] font-black uppercase tracking-widest opacity-40 ml-1">Blueprint Registry Name</Label>
                           <Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="h-10 rounded-xl bg-background text-xs font-bold" />
                        </div>
                        <div className="space-y-1.5">
                           <Label className="text-[8px] font-black uppercase tracking-widest opacity-40 ml-1">Communication Category</Label>
                           <Select value={form.category} onValueChange={v => setForm({...form, category: v})}>
                              <SelectTrigger className="h-10 rounded-xl bg-background text-[10px] font-bold"><SelectValue /></SelectTrigger>
                              <SelectContent className="rounded-xl">
                                 {CATEGORIES.map(c => <SelectItem key={c.id} value={c.id} className="text-xs">{c.label}</SelectItem>)}
                              </SelectContent>
                           </Select>
                        </div>
                     </div>
                     <div className="space-y-1.5">
                        <Label className="text-[8px] font-black uppercase tracking-widest opacity-40 ml-1">Email Subject Line</Label>
                        <Input value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} className="h-10 rounded-xl bg-background text-xs font-bold" />
                     </div>
                     <div className="space-y-1.5">
                        <Label className="text-[8px] font-black uppercase tracking-widest opacity-40 ml-1">Preheader (Preview Text)</Label>
                        <Input value={form.textContent} onChange={e => setForm({...form, textContent: e.target.value})} className="h-10 rounded-xl bg-background text-[10px]" />
                     </div>
                  </footer>
               </Card>
            </div>
            <div className="p-8 text-center opacity-30 select-none">
              <div className="flex items-center justify-center gap-6">
                <div className="h-[1px] w-20 bg-border" />
                <ShieldCheck className="w-4 h-4" />
                <div className="h-[1px] w-20 bg-border" />
              </div>
              <p className="text-[8px] font-black uppercase tracking-[0.5em] mt-4">
                APN-TEMPLATE-MESH • REGISTRY STABILIZED
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
