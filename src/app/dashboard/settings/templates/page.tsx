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
  ShieldX
} from 'lucide-react';
import Editor from 'react-simple-code-editor';
import { highlight, languages } from 'prismjs';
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
import { stabilizeNotificationTemplate, testTemplatePropagation } from '@/app/actions/notification-templates';
import { getSampleTemplateContext, parseTemplate } from '@/lib/template-parser';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format } from 'date-fns';
import { EmptyState } from '@/components/shared/empty-state';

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
  
  const [selectedEvent, setSelectedEvent] = useState<string>(EVENT_CHANNELS[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');

  const canManage = hasPermission(APN_PERMISSIONS.NEWSLETTER_TEMPLATES_MANAGE);
  const { data: dbTemplates, loading } = useQueryMesh<any>('notificationTemplates', [], 100, canManage);

  const [form, setForm] = useState({
    titleTemplate: '',
    messageTemplate: '',
    htmlContent: '',
    category: 'OPERATIONAL' as any,
    isActive: true
  });

  const activeTemplate = useMemo(() => dbTemplates.find((t: any) => t.id === selectedEvent), [dbTemplates, selectedEvent]);

  useEffect(() => {
    if (activeTemplate) {
      setForm({
        titleTemplate: activeTemplate.titleTemplate || '',
        messageTemplate: activeTemplate.messageTemplate || '',
        htmlContent: activeTemplate.htmlContent || DEFAULT_HTML_BLUEPRINT,
        category: activeTemplate.category || 'OPERATIONAL',
        isActive: activeTemplate.isActive ?? true
      });
    } else {
      setForm({
        titleTemplate: 'Update: {{project_name}}',
        messageTemplate: 'Hello {{name}},\n\nThis is an automated update about project {{project_id}}.',
        htmlContent: DEFAULT_HTML_BLUEPRINT,
        category: 'OPERATIONAL',
        isActive: false
      });
    }
  }, [selectedEvent, activeTemplate]);

  const previewContext = useMemo(() => getSampleTemplateContext(), []);
  const previewTitle = useMemo(() => parseTemplate(form.titleTemplate, previewContext), [form.titleTemplate, previewContext]);
  const previewMessage = useMemo(() => parseTemplate(form.messageTemplate, previewContext), [form.messageTemplate, previewContext]);
  const renderedHtml = useMemo(() => parseTemplate(form.htmlContent, { ...previewContext, unsubscribe_url: '#' }), [form.htmlContent, previewContext]);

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
        toast({ title: "Design Saved", description: `Message template for ${selectedEvent.replace(/_/g, ' ')} updated.` });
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
        toast({ title: "Test Sent", description: "A sample message has been sent to your email." });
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

  if (!permissionsLoaded) return <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary" /></div>;

  if (!canManage) {
    return <EmptyState icon={ShieldX} title="Access Denied" description="Your identity node lacks permission to manage system templates." />;
  }

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Email Designer
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">
            Edit the automated messages sent by the system.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <Card className="border-none glass-card h-fit lg:sticky lg:top-24">
           <CardHeader className="p-6 border-b border-border/30">
              <div className="relative">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
                 <Input 
                  placeholder="Search Messages..." 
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

        <div className="lg:col-span-3 space-y-8 animate-fade-in-up">
           <Card className="border-none glass-card overflow-hidden">
             <CardHeader className="p-10 border-b border-border/30 bg-secondary/5 flex flex-row items-center justify-between">
                <div className="space-y-1">
                   <div className="flex items-center gap-3">
                      <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 uppercase font-black text-[8px]">{selectedEvent}</Badge>
                      <StatusIndicator status={form.isActive ? 'success' : 'pending'} label={form.isActive ? 'Custom design active' : 'System default'} />
                </div>
                   <CardTitle className="text-2xl font-black mt-2">Edit Template</CardTitle>
                </div>
                <div className="flex items-center gap-4">
                   <div className="flex items-center gap-2 mr-4">
                      <Label htmlFor="active-toggle" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Use custom design</Label>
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
                     <Send className="w-3.5 h-3.5" /> Test
                   </Button>
                   <Button 
                    onClick={handleSave} 
                    disabled={isProcessing}
                    className="rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest h-11 shadow-2xl"
                   >
                     {isProcessing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                     Save Design
                   </Button>
                </div>
             </CardHeader>
             
             <CardContent className="p-10">
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
                   <div className="space-y-8">
                      <div className="space-y-3">
                         <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Email Subject Line</label>
                         <Input 
                           value={form.titleTemplate} 
                           onChange={e => setForm({...form, titleTemplate: e.target.value})}
                           className="font-bold text-lg rounded-2xl h-14"
                           placeholder="e.g. Update: {{project_name}}"
                         />
                      </div>

                      <div className="space-y-3">
                         <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Email Message Body</label>
                         <Textarea 
                           value={form.messageTemplate}
                           onChange={e => setForm({...form, messageTemplate: e.target.value})}
                           className="min-h-[250px] font-medium leading-relaxed rounded-[2rem] p-6 text-sm"
                           placeholder="Enter your message. Use {{tags}} for dynamic info."
                         />
                      </div>

                      <div className="space-y-4 pt-4 border-t border-border/20">
                         <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                           <Code className="w-4 h-4" /> Available Tags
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

                   <div className="space-y-8">
                      <div className="flex items-center justify-between">
                         <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                           <Eye className="w-4 h-4" /> Live Projection
                         </h4>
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
                      
                      <div className="space-y-6">
                         <div className="bg-white rounded-[2.5rem] border border-border/30 overflow-hidden shadow-2xl relative">
                            <div className="bg-background/80 p-4 border-b border-border/50 flex items-center gap-3">
                               <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                                  <Monitor className="w-4 h-4 text-primary" />
                                </div>
                                <span className="text-[9px] font-black uppercase tracking-widest opacity-60">Email View</span>
                            </div>
                            <div className={cn(
                              "mx-auto transition-all duration-500 bg-white",
                              previewDevice === 'desktop' ? "w-full" : "w-[375px] border-x-4 border-slate-900 h-[600px] overflow-y-auto"
                            )}>
                              <iframe className="w-full h-full border-none min-h-[500px]" title="Template Preview Mesh" srcDoc={renderedHtml} />
                            </div>
                         </div>
                      </div>

                      <div className="p-6 bg-secondary/10 rounded-2xl flex items-center gap-4">
                         <Info className="w-5 h-5 text-primary shrink-0" />
                         <p className="text-[9px] font-bold text-muted-foreground uppercase leading-relaxed tracking-widest">
                           This is a sample preview. Real emails will include actual project data.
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

const EVENT_CHANNELS = [
  'PROJECT_CREATED', 'PROJECT_ASSIGNMENT', 'PROJECT_ACTIVATED', 
  'PROJECT_INITIALIZED', 'PROJECT_STABILIZED', 'BOOKING_SUBMITTED', 
  'PAYMENT_VERIFIED', 'PAYMENT_RECEIVED', 'AGREEMENT_SENT', 
  'AGREEMENT_SIGN', 'DEADLINE_ALERT', 'TASK_ASSIGNMENT', 
  'TASK_REVIEW_DECISION', 'SECURITY_ALERT'
];

const VARIABLE_MANIFEST = [
  { key: 'name', label: 'Recipient Name' },
  { key: 'client_name', label: 'Partner Name' },
  { key: 'project_name', label: 'Project Name' },
  { key: 'project_id', label: 'Project ID' },
  { key: 'task_name', label: 'Task Name' },
  { key: 'invoice_id', label: 'Invoice ID' },
  { key: 'amount', label: 'Cost' },
  { key: 'due_date', label: 'Date' },
  { key: 'secure_link', label: 'Secure Link' },
];
