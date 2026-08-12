'use client';

import React, { useState, useMemo } from 'react';
import { 
  FileText, 
  Settings2, 
  Loader2, 
  Send, 
  Save, 
  Eye, 
  Code,
  Zap,
  Info,
  CheckCircle2,
  X,
  Plus,
  MessageSquare,
  Search,
  ChevronRight,
  Monitor,
  Switch as SwitchIcon
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { stabilizeNotificationTemplate, testTemplatePropagation } from '@/app/actions/notification-templates';
import { parseTemplate, getSampleTemplateContext } from '@/lib/template-parser';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';

const EVENT_CHANNELS = [
  'PROJECT_CREATED', 'PROJECT_ASSIGNMENT', 'PROJECT_ACTIVATED', 
  'PROJECT_INITIALIZED', 'PROJECT_STABILIZED', 'BOOKING_SUBMITTED', 
  'PAYMENT_VERIFIED', 'PAYMENT_RECEIVED', 'AGREEMENT_SENT', 
  'AGREEMENT_SIGN', 'DEADLINE_ALERT', 'TASK_ASSIGNMENT', 
  'TASK_REVIEW_DECISION', 'SECURITY_ALERT'
];

const VARIABLE_MANIFEST = [
  { key: 'name', label: 'Recipient Name' },
  { key: 'client_name', label: 'Entity Hub Name' },
  { key: 'project_name', label: 'Production Title' },
  { key: 'project_id', label: 'Production Token' },
  { key: 'task_name', label: 'Mission Item' },
  { key: 'invoice_id', label: 'Capital Token' },
  { key: 'amount', label: 'Currency Value' },
  { key: 'due_date', label: 'Terminus Date' },
  { key: 'secure_link', label: 'Secure Handshake Link' },
];

export default function TemplateManager() {
  const { user } = useUser();
  const { toast } = useToast();
  const [selectedEvent, setSelectedEvent] = useState<string>(EVENT_CHANNELS[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Real-time Mesh Sync
  const { data: dbTemplates, loading } = useQueryMesh<any>('notificationTemplates');

  // Working state
  const [form, setForm] = useState({
    titleTemplate: '',
    messageTemplate: '',
    category: 'OPERATIONAL' as any,
    isActive: true
  });

  // Derived current template from DB or local default
  const activeTemplate = dbTemplates.find((t: any) => t.id === selectedEvent);

  // Sync working state when selection changes
  React.useEffect(() => {
    if (activeTemplate) {
      setForm({
        titleTemplate: activeTemplate.titleTemplate,
        messageTemplate: activeTemplate.messageTemplate,
        category: activeTemplate.category || 'OPERATIONAL',
        isActive: activeTemplate.isActive ?? true
      });
    } else {
      setForm({
        titleTemplate: 'Technical Dispatch: {{project_name}}',
        messageTemplate: 'Greetings {{name}},\n\nThis is a clinical notification regarding project {{project_id}}.',
        category: 'OPERATIONAL',
        isActive: false
      });
    }
  }, [selectedEvent, activeTemplate]);

  const previewContext = useMemo(() => getSampleTemplateContext(), []);
  const previewTitle = parseTemplate(form.titleTemplate, previewContext);
  const previewMessage = parseTemplate(form.messageTemplate, previewContext);

  const handleSave = async () => {
    if (!user) return;
    setIsProcessing(true);
    try {
      const result = await stabilizeNotificationTemplate(user.uid, {
        ...form,
        name: selectedEvent,
        id: selectedEvent
      });
      if (result.success) {
        toast({ title: "Template Stabilized", description: `Dynamic blueprint for ${selectedEvent} propagated.` });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleTest = async () => {
    if (!user) return;
    setIsProcessing(true);
    try {
      const result = await testTemplatePropagation(user.uid, selectedEvent as any, previewContext);
      if (result.success) {
        toast({ title: "Test Dispatched", description: "A simulated handshake has been sent to your identity node." });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const insertVariable = (v: string) => {
    setForm(prev => ({
      ...prev,
      messageTemplate: prev.messageTemplate + ` {{${v}}}`
    }));
  };

  const filteredEvents = EVENT_CHANNELS.filter(e => e.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Communication Blueprints
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Orchestrate clinical notification logic and dynamic variable propagation.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar: Event Mesh */}
        <Card className="border-none glass-card h-fit lg:sticky lg:top-24">
           <CardHeader className="p-6 border-b border-border/30">
              <div className="relative">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
                 <Input 
                  placeholder="Filter Events..." 
                  className="pl-8 h-9 text-xs rounded-xl"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                 />
              </div>
           </CardHeader>
           <CardContent className="p-3 max-h-[60vh] overflow-y-auto custom-scrollbar">
              {filteredEvents.map(event => {
                const isCustom = dbTemplates.some((t: any) => t.id === event && t.isActive);
                const isSelected = selectedEvent === event;
                return (
                  <button
                    key={event}
                    onClick={() => setSelectedEvent(event)}
                    className={cn(
                      "w-full text-left px-4 py-3 rounded-xl transition-all flex items-center justify-between group",
                      isSelected ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" : "hover:bg-secondary/10"
                    )}
                  >
                    <span className="text-[10px] font-black uppercase tracking-widest truncate">{event.replace(/_/g, ' ')}</span>
                    {isCustom && (
                      <div className={cn("w-1.5 h-1.5 rounded-full bg-green-500", isSelected && "bg-white animate-pulse")} />
                    )}
                  </button>
                );
              })}
           </CardContent>
        </Card>

        {/* Main Editor Mesh */}
        <div className="lg:col-span-3 space-y-8 animate-fade-in-up">
           <Card className="border-none glass-card overflow-hidden">
             <CardHeader className="p-10 border-b border-border/30 flex flex-row items-center justify-between">
                <div className="space-y-1">
                   <div className="flex items-center gap-3">
                      <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 uppercase font-black">{selectedEvent}</Badge>
                      <StatusIndicator status={form.isActive ? 'success' : 'pending'} label={form.isActive ? 'Custom Active' : 'System Default'} />
                   </div>
                   <CardTitle className="text-2xl font-black mt-2">Template Orchestrator</CardTitle>
                </div>
                <div className="flex items-center gap-4">
                   <div className="flex items-center gap-2 mr-4">
                      <Label htmlFor="active-toggle" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Override System Default</Label>
                      <Switch 
                        id="active-toggle" 
                        checked={form.isActive} 
                        onCheckedChange={c => setForm({...form, isActive: c})}
                      />
                   </div>
                   <Button 
                    variant="outline" 
                    onClick={handleTest} 
                    disabled={isProcessing}
                    className="rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest h-11"
                   >
                     <Send className="w-3.5 h-3.5" /> Test Handshake
                   </Button>
                   <Button 
                    onClick={handleSave} 
                    disabled={isProcessing}
                    className="rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest h-11 shadow-2xl"
                   >
                     {isProcessing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                     Stabilize Blueprint
                   </Button>
                </div>
             </CardHeader>
             
             <CardContent className="p-10">
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
                   {/* Editor Node */}
                   <div className="space-y-8">
                      <div className="space-y-3">
                         <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Dynamic Title Node</label>
                         <Input 
                           value={form.titleTemplate} 
                           onChange={e => setForm({...form, titleTemplate: e.target.value})}
                           className="font-bold text-lg rounded-2xl h-14"
                           placeholder="e.g. Mission Alert: {{project_name}}"
                         />
                      </div>

                      <div className="space-y-3">
                         <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Message Narrative Mesh</label>
                         <Textarea 
                           value={form.messageTemplate}
                           onChange={e => setForm({...form, messageTemplate: e.target.value})}
                           className="min-h-[250px] font-medium leading-relaxed rounded-[2rem] p-6 text-sm"
                           placeholder="Enter narrative with {{variables}}..."
                         />
                      </div>

                      <div className="space-y-4 pt-4 border-t border-border/20">
                         <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                           <Code className="w-4 h-4" /> Variable Manifest
                         </h4>
                         <div className="flex flex-wrap gap-2">
                            {VARIABLE_MANIFEST.map(v => (
                              <Badge 
                                key={v.key} 
                                onClick={() => insertVariable(v.key)}
                                variant="secondary" 
                                className="cursor-pointer hover:bg-primary hover:text-white transition-all py-1.5 px-3 rounded-lg text-[9px] font-bold lowercase font-mono border border-border/50"
                              >
                                &#123;&#123;{v.key}&#125;&#125;
                              </Badge>
                            ))}
                         </div>
                      </div>
                   </div>

                   {/* Preview Mesh */}
                   <div className="space-y-8">
                      <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                        <Eye className="w-4 h-4" /> Live Registry Preview
                      </h4>
                      
                      <div className="space-y-6">
                         {/* Email Preview Mock */}
                         <div className="bg-secondary/10 rounded-[2.5rem] border border-border/50 overflow-hidden">
                            <div className="bg-background/80 p-4 border-b border-border/50 flex items-center gap-3">
                               <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                                  <Monitor className="w-4 h-4 text-primary" />
                                </div>
                                <span className="text-[9px] font-black uppercase tracking-widest opacity-60">Corporate Handshake Dispatch</span>
                            </div>
                            <div className="p-10 space-y-6">
                               <div className="space-y-1">
                                  <p className="text-[9px] font-black uppercase text-muted-foreground">Subject Line</p>
                                  <p className="text-xl font-black tracking-tight">{previewTitle || '[No Title]'}</p>
                               </div>
                               <div className="h-[1px] w-full bg-border/30" />
                               <div className="text-sm font-medium text-muted-foreground leading-relaxed whitespace-pre-wrap">
                                  {previewMessage || '[No Content Propagated]'}
                               </div>
                               <div className="pt-8 flex justify-center">
                                  <Button variant="outline" className="rounded-xl font-black uppercase text-[10px] tracking-widest h-12 px-8 border-primary/20 text-primary">
                                    Secure Action Node <ChevronRight className="w-3 h-3 ml-2" />
                                  </Button>
                               </div>
                            </div>
                         </div>

                         {/* In-App Preview Mock */}
                         <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 flex gap-4">
                            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20 shrink-0">
                               <Zap className="w-5 h-5 text-white" />
                            </div>
                            <div className="space-y-1.5">
                               <p className="text-sm font-black">{previewTitle}</p>
                               <p className="text-[11px] text-muted-foreground font-medium line-clamp-2">{previewMessage}</p>
                            </div>
                         </div>
                      </div>

                      <div className="p-6 bg-secondary/10 rounded-2xl flex items-center gap-4">
                         <Info className="w-5 h-5 text-primary shrink-0" />
                         <p className="text-[9px] font-bold text-muted-foreground uppercase leading-relaxed tracking-widest">
                           The preview utilizes clinical sample data. Real-time propagation will utilize specific project, client, or mission telemetry.
                         </p>
                      </div>
                   </div>
                </div>
             </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}
