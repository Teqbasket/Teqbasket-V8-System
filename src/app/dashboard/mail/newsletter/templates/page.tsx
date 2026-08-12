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
  Maximize2,
  Minimize2,
  X,
  Zap,
  Tag,
  Monitor,
  Smartphone,
  ChevronRight,
  MoreVertical,
  ExternalLink,
  ChevronLeft,
  Clock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { stabilizeNewsletterTemplate, testNewsletterDispatch, purgeNewsletterTemplate } from '@/app/actions/newsletter-templates';
import { parseTemplate, getSampleTemplateContext } from '@/lib/template-parser';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const MERGE_VARIABLES = [
  { key: 'name', label: 'Full Name' },
  { key: 'client_name', label: 'Entity Hub' },
  { key: 'project_name', label: 'Production Title' },
  { key: 'amount', label: 'Capital Value' },
  { key: 'due_date', label: 'Terminus' },
  { key: 'unsubscribe_url', label: 'Compliance Link' },
];

export default function NewsletterTemplateHub() {
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  
  const { user } = useUser();
  const { toast } = useToast();
  const { data: templates, loading } = useQueryMesh<any>('newsletterTemplates');

  const [form, setForm] = useState({
    id: '',
    name: '',
    subject: '',
    htmlContent: '',
    textContent: '',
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
        name: 'New Newsletter Node',
        subject: 'Corporate Intelligence: {{project_name}}',
        htmlContent: '<html>\n<body style="font-family: sans-serif; padding: 40px; color: #333;">\n  <h1 style="color: #0066ff;">Greetings {{name}},</h1>\n  <p>This is a high-fidelity communication from the APN Business OS.</p>\n  <hr/>\n  <p style="font-size: 12px; color: #999;">Manage preferences: <a href="{{unsubscribe_url}}">Unsubscribe</a></p>\n</body>\n</html>',
        textContent: 'Greetings {{name}},\n\nThis is a high-fidelity communication from the APN Business OS.\n\nUnsubscribe: {{unsubscribe_url}}',
        category: 'MARKETING',
        isActive: true
      });
    }
  }, [activeTemplate, activeTemplateId]);

  const previewContext = useMemo(() => ({
    ...getSampleTemplateContext(),
    unsubscribe_url: 'https://apn.com/unsubscribe/node'
  }), []);

  const renderedHtml = useMemo(() => 
    parseTemplate(form.htmlContent, previewContext), 
    [form.htmlContent, previewContext]
  );

  const handleSave = async () => {
    if (!user) return;
    setIsProcessing('save');
    try {
      const result = await stabilizeNewsletterTemplate(user.uid, form);
      if (result.success) {
        toast({ title: "Blueprint Stabilized", description: "Template propagated to global registry." });
        if (activeTemplateId === 'new') setActiveTemplateId(result.id);
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleTestSend = async () => {
    if (!user || !activeTemplateId || activeTemplateId === 'new') return;
    setIsProcessing('test');
    try {
      const result = await testNewsletterDispatch(user.uid, activeTemplateId, user.email!);
      if (result.success) {
        toast({ title: "Handshake Dispatched", description: `Test email sent to ${user.email}.` });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handlePurge = async (id: string) => {
    if (!confirm('Execute clinical removal of this blueprint?')) return;
    setIsProcessing(id);
    try {
      const result = await purgeNewsletterTemplate(user.uid, id);
      if (result.success) {
        toast({ title: "Node Purged", description: "Template removed from operational mesh." });
        if (activeTemplateId === id) setActiveTemplateId(null);
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const insertVariable = (v: string) => {
    const codeArea = document.getElementById('html-orchestrator') as HTMLTextAreaElement;
    if (codeArea) {
      const start = codeArea.selectionStart;
      const end = codeArea.selectionEnd;
      const text = form.htmlContent;
      const before = text.substring(0, start);
      const after = text.substring(end);
      const newText = before + `{{${v}}}` + after;
      setForm({...form, htmlContent: newText});
    }
  };

  return (
    <div className="h-[calc(100vh-12rem)] flex gap-8 animate-fade-in-up">
      
      {/* 1. Sidebar: Blueprint Registry */}
      <Card className="w-80 border-none glass-card flex flex-col shrink-0 overflow-hidden">
        <CardHeader className="p-6 border-b border-border/30">
          <div className="flex items-center justify-between mb-4">
             <CardTitle className="text-xl font-black tracking-tight">Blueprints</CardTitle>
             <Button variant="ghost" size="icon" onClick={() => setActiveTemplateId('new')} className="rounded-xl"><Plus className="w-5 h-5" /></Button>
          </div>
          <div className="relative">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
             <Input 
              placeholder="Query Blueprints..." 
              className="pl-8 h-9 text-xs rounded-xl"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
             />
          </div>
        </CardHeader>
        <CardContent className="flex-1 p-3 space-y-1 overflow-y-auto custom-scrollbar">
           {loading ? (
             <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
           ) : templates.filter(t => t.name.toLowerCase().includes(searchQuery.toLowerCase())).map((t) => (
             <button
              key={t.id}
              onClick={() => setActiveTemplateId(t.id)}
              className={cn(
                "w-full text-left p-4 rounded-2xl transition-all flex items-center justify-between group",
                activeTemplateId === t.id ? "bg-primary text-primary-foreground shadow-lg" : "hover:bg-secondary/10"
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
               <ChevronRight className={cn("w-4 h-4 opacity-40 group-hover:opacity-100 transition-all", activeTemplateId === t.id && "text-white opacity-100")} />
             </button>
           ))}
        </CardContent>
      </Card>

      {/* 2. Main Workspace Mesh */}
      <div className="flex-1 flex flex-col gap-8">
        {!activeTemplateId ? (
          <Card className="flex-1 border-none glass-card flex flex-col items-center justify-center space-y-6 opacity-40">
             <div className="w-24 h-24 bg-primary/10 rounded-[2.5rem] flex items-center justify-center">
                <Code className="w-12 h-12 text-primary" />
             </div>
             <p className="text-sm font-black uppercase tracking-[0.2em]">Select an architectural blueprint to edit</p>
          </Card>
        ) : (
          <div className="flex-1 flex flex-col gap-8">
            {/* Context Header */}
            <Card className="border-none glass-card p-6 flex flex-row items-center justify-between">
              <div className="flex items-center gap-6">
                 <button onClick={() => setActiveTemplateId(null)} className="p-2 rounded-xl hover:bg-secondary/10 transition-all"><ChevronLeft className="w-5 h-5" /></button>
                 <div className="space-y-1">
                    <div className="flex items-center gap-3">
                       <h2 className="text-2xl font-black tracking-tight">{form.name || 'Untitled Node'}</h2>
                       <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 uppercase font-black text-[8px]">{activeTemplate?.displayId || 'INITIALIZING'}</Badge>
                    </div>
                    <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                       <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Updated {activeTemplate?.updatedAt ? format(activeTemplate.updatedAt.toDate(), 'HH:mm') : 'Recently'}</span>
                    </div>
                 </div>
              </div>
              <div className="flex gap-4">
                 <Button variant="outline" onClick={handleTestSend} disabled={isProcessing !== null || activeTemplateId === 'new'} className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
                    {isProcessing === 'test' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                    Test Handshake
                 </Button>
                 <Button onClick={handleSave} disabled={isProcessing !== null} className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2 shadow-2xl px-10">
                    {isProcessing === 'save' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                    Stabilize Blueprint
                 </Button>
              </div>
            </Card>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-8 overflow-hidden">
               {/* Orchestrator: Code Editor */}
               <Card className="border-none glass-card flex flex-col overflow-hidden">
                  <header className="p-6 border-b border-border/30 flex items-center justify-between bg-secondary/5">
                     <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                        <Code className="w-4 h-4 text-primary" /> Orchestration
                     </h3>
                     <div className="flex gap-2">
                        {MERGE_VARIABLES.map(v => (
                           <button 
                            key={v.key} 
                            onClick={() => insertVariable(v.key)}
                            className="px-2 py-1 bg-primary/10 border border-primary/20 rounded-lg text-[8px] font-black text-primary hover:bg-primary hover:text-white transition-all uppercase tracking-tighter"
                           >
                             &#123;{v.key}&#125;
                           </button>
                        ))}
                     </div>
                  </header>
                  <CardContent className="flex-1 p-0 flex flex-col">
                     <div className="p-6 space-y-4 border-b border-border/10">
                        <div className="space-y-1.5">
                           <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Blueprint Name</label>
                           <Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="h-10 rounded-xl bg-background/50 font-bold" />
                        </div>
                        <div className="space-y-1.5">
                           <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Propagation Subject</label>
                           <Input value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} className="h-10 rounded-xl bg-background/50 font-black" />
                        </div>
                     </div>
                     <div className="flex-1 relative">
                        <textarea 
                          id="html-orchestrator"
                          className="w-full h-full p-8 bg-background/50 font-mono text-xs leading-relaxed focus:outline-none resize-none custom-scrollbar"
                          spellCheck={false}
                          value={form.htmlContent}
                          onChange={e => setForm({...form, htmlContent: e.target.value})}
                        />
                        <div className="absolute top-4 right-8 opacity-20 pointer-events-none text-[8px] font-black uppercase tracking-[0.4em]">HTML Payload Mesh</div>
                     </div>
                  </CardContent>
               </Card>

               {/* Projection: Preview */}
               <Card className="border-none glass-card flex flex-col overflow-hidden">
                  <header className="p-6 border-b border-border/30 flex items-center justify-between bg-secondary/5">
                     <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                        <Eye className="w-4 h-4 text-primary" /> Projection
                     </h3>
                     <div className="flex bg-background/80 p-1 rounded-xl border border-border/50">
                        <button 
                          onClick={() => setPreviewDevice('desktop')}
                          className={cn("p-1.5 rounded-lg transition-all", previewDevice === 'desktop' ? "bg-primary text-white" : "text-muted-foreground hover:bg-secondary/10")}
                        >
                          <Monitor className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={() => setPreviewDevice('mobile')}
                          className={cn("p-1.5 rounded-lg transition-all", previewDevice === 'mobile' ? "bg-primary text-white" : "text-muted-foreground hover:bg-secondary/10")}
                        >
                          <Smartphone className="w-3.5 h-3.5" />
                        </button>
                     </div>
                  </header>
                  <CardContent className="flex-1 p-0 flex flex-col bg-secondary/10 relative">
                     <div className={cn(
                       "flex-1 transition-all duration-500 mx-auto bg-white shadow-2xl overflow-hidden",
                       previewDevice === 'desktop' ? "w-full" : "w-[375px] my-10 rounded-[3rem] border-[12px] border-gray-900"
                     )}>
                        <iframe 
                          className="w-full h-full border-none"
                          title="Template Preview Mesh"
                          srcDoc={renderedHtml}
                        />
                     </div>
                  </CardContent>
               </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
