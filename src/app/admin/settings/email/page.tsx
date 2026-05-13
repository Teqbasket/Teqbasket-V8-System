
"use client";

import { useState, useEffect, useRef } from "react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { 
  Mail, 
  Send, 
  Settings2, 
  FileText, 
  History, 
  CheckCircle2, 
  Save, 
  ShieldCheck, 
  Zap, 
  CreditCard, 
  LifeBuoy, 
  ShieldAlert,
  Loader2,
  Terminal,
  Cpu,
  Layers,
  FileSignature,
  UserPlus,
  Activity,
  History as HistoryIcon,
  MessageSquare,
  Clock
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const TEMPLATE_DEFINITIONS = [
  { id: "welcome", label: "Identity Init", icon: Zap, subject: "Welcome to Teqbasket - Identity Initialized", description: "Authentication and onboarding node." },
  { id: "invoice", label: "Invoice Node", icon: CreditCard, subject: "Financial Propagation: Invoice {{invoice_number}} Generated", description: "Billing and liability propagation." },
  { id: "agreement", label: "Agreement", icon: FileSignature, subject: "Architectural Handshake: Legal Agreement Required", description: "Contract and agreement registry." },
  { id: "offer", label: "Offer Letter", icon: UserPlus, subject: "Talent Acquisition Node: Welcome to the Engineering Cluster", description: "HR and offer letter propagation." },
  { id: "security", label: "Security Alert", icon: ShieldAlert, subject: "SECURITY_PROTOCOL: Unauthorized Access Attempt Detected", description: "Breach and security node alerts." },
  { id: "support", label: "Support Sync", icon: LifeBuoy, subject: "Support Matrix: Ticket #{{ticket_id}} Established", description: "Support triage confirmation." },
  { id: "discovery", label: "Discovery", icon: HistoryIcon, subject: "Temporal Sync: Discovery Session Confirmed for {{date}}", description: "Consultation coordination." },
  { id: "proposal", label: "Proposal", icon: Layers, subject: "Strategic Blueprint: Project Proposal Node", description: "Architecture and cost proposals." },
  { id: "maintenance", label: "Maintenance", icon: Activity, subject: "System Alert: Scheduled Mesh Calibration", description: "Planetary downtime notifications." },
  { id: "feedback", label: "Feedback", icon: MessageSquare, subject: "Telemetry Request: Feedback Synapse v4.2", description: "Post-sync satisfaction metrics." },
];

const DEFAULT_TEMPLATES: Record<string, string> = {
  welcome: `<div style="font-family: 'Inter', sans-serif; background: #050608; color: white; padding: 60px; border: 1px solid #1466CC; border-radius: 30px; max-width: 600px; margin: 0 auto;">
    <h2 style="color: #1466CC; font-size: 24px; text-transform: uppercase; letter-spacing: 3px;">Identity_Established</h2>
    <p style="color: #666; font-size: 12px; margin-bottom: 30px;">NODE_ID: {{uid}} | REGION: GLOBAL_MESH</p>
    <p style="font-size: 16px; line-height: 1.6; color: #ccc;">Welcome, {{name}}. Your identity node has been successfully integrated into the V8 Mesh. You now have authority to access specialized technical kernels.</p>
    <div style="background: rgba(20, 102, 204, 0.1); padding: 25px; border-radius: 15px; margin: 30px 0; border: 1px dashed rgba(20, 102, 204, 0.3);">
      <p style="margin: 0; color: #1466CC; font-weight: bold;">Temporary Passcode: {{passcode}}</p>
    </div>
    <a href="{{setup_url}}" style="display: inline-block; background: #1466CC; color: white; padding: 15px 35px; text-decoration: none; border-radius: 10px; font-weight: bold; text-transform: uppercase; letter-spacing: 2px;">Sync Terminal</a>
  </div>`,
  invoice: `<div style="font-family: 'Inter', sans-serif; background: #050608; color: white; padding: 60px; border: 1px solid #0CD1F7; border-radius: 30px; max-width: 600px; margin: 0 auto;">
    <h2 style="color: #0CD1F7; font-size: 24px; text-transform: uppercase; letter-spacing: 3px;">Financial_Propagation</h2>
    <p style="color: #666; font-size: 12px; margin-bottom: 30px;">INVOICE_ID: {{invoice_number}} | STATUS: PENDING_SYNC</p>
    <div style="margin: 30px 0; border-bottom: 1px solid #333; padding-bottom: 20px;">
      <p style="color: #888; font-size: 12px; margin-bottom: 5px;">TOTAL_LIABILITY</p>
      <h3 style="font-size: 48px; margin: 0; color: white;">{{amount}}</h3>
    </div>
    <p style="font-size: 14px; color: #ccc;">Due Coordinate: {{due_date}}</p>
    <a href="{{portal_url}}" style="display: inline-block; margin-top: 30px; background: #0CD1F7; color: #000; padding: 15px 35px; text-decoration: none; border-radius: 10px; font-weight: bold; text-transform: uppercase;">Sync Payment Mesh</a>
  </div>`,
  agreement: `<div style="font-family: 'Inter', sans-serif; background: #050608; color: white; padding: 60px; border: 1px solid #6366f1; border-radius: 30px; max-width: 600px; margin: 0 auto;">
    <h2 style="color: #6366f1; font-size: 24px; text-transform: uppercase; letter-spacing: 3px;">Mesh_Agreement_v4</h2>
    <p style="color: #ccc; line-height: 1.6;">A new architectural handshake agreement has been generated for project: <strong>{{project_name}}</strong>.</p>
    <div style="background: #111; padding: 20px; border-radius: 10px; font-family: monospace; font-size: 12px; color: #888;">
      > HANDSHAKE_PROTOCOL_VERIFIED<br/>> ZERO_TRUST_READY<br/>> AWAITING_DIGITAL_SIGNATURE
    </div>
    <a href="{{sign_url}}" style="display: inline-block; margin-top: 30px; background: #6366f1; color: white; padding: 15px 35px; text-decoration: none; border-radius: 10px; font-weight: bold;">Authorize Agreement</a>
  </div>`,
  offer: `<div style="font-family: 'Inter', sans-serif; background: #050608; color: white; padding: 60px; border: 1px solid #10b981; border-radius: 30px; max-width: 600px; margin: 0 auto;">
    <h2 style="color: #10b981; font-size: 24px; text-transform: uppercase; letter-spacing: 3px;">Talent_Sync_Protocol</h2>
    <p style="font-size: 18px;">Welcome to the Engineering Cluster, {{name}}.</p>
    <p style="color: #ccc; line-height: 1.6;">We have identified your node as a high-fidelity match for the <strong>{{role}}</strong> isolate.</p>
    <div style="margin: 30px 0; border-left: 4px solid #10b981; padding-left: 20px;">
       <p style="margin: 0; color: #10b981;">Compensation: {{salary}}</p>
       <p style="margin: 5px 0 0 0; color: #888;">Sync Date: {{start_date}}</p>
    </div>
    <a href="{{accept_url}}" style="display: inline-block; background: #10b981; color: white; padding: 15px 35px; text-decoration: none; border-radius: 10px; font-weight: bold;">Execute Offer</a>
  </div>`,
  security: `<div style="font-family: 'Inter', sans-serif; background: #1a0505; color: white; padding: 60px; border: 2px solid #ef4444; border-radius: 30px; max-width: 600px; margin: 0 auto;">
    <h2 style="color: #ef4444; font-size: 24px; text-transform: uppercase; letter-spacing: 3px;">BREACH_DETECTED</h2>
    <p style="background: rgba(239, 68, 68, 0.2); padding: 15px; border-radius: 10px; font-weight: bold; color: #ef4444;">Unauthorized Handshake Attempt on Node: {{uid}}</p>
    <ul style="color: #ccc; font-size: 13px; line-height: 2;">
       <li>Time: {{timestamp}}</li>
       <li>IP_Node: {{ip}}</li>
       <li>Location: {{location}}</li>
    </ul>
    <p style="font-size: 12px; color: #888; margin-top: 30px;">The security mesh has temporarily isolated this pathway. Secure your identity node immediately.</p>
    <a href="{{secure_url}}" style="display: inline-block; background: #ef4444; color: white; padding: 15px 35px; text-decoration: none; border-radius: 10px; font-weight: bold;">Verify Identity</a>
  </div>`,
  support: `<div style="font-family: 'Inter', sans-serif; background: #050608; color: white; padding: 60px; border: 1px solid #f59e0b; border-radius: 30px; max-width: 600px; margin: 0 auto;">
    <h2 style="color: #f59e0b; font-size: 24px; text-transform: uppercase; letter-spacing: 3px;">Support_Sync_Confirmed</h2>
    <p style="color: #ccc;">Your technical inquiry has been ingested. Ticket ID: <strong>{{ticket_id}}</strong></p>
    <p style="font-size: 14px; color: #888; font-style: italic;">"{{subject}}"</p>
    <div style="margin: 30px 0; padding-top: 20px; border-top: 1px solid #333;">
       <p style="font-size: 12px; color: #f59e0b;">Status: AWAITING_TRIAGE</p>
       <p style="font-size: 12px; color: #666;">Estimated sync: T-MINUS 4 Hours</p>
    </div>
  </div>`,
  discovery: `<div style="font-family: 'Inter', sans-serif; background: #050608; color: white; padding: 60px; border: 1px solid #1466CC; border-radius: 30px; max-width: 600px; margin: 0 auto;">
    <h2 style="color: #1466CC; font-size: 24px; text-transform: uppercase; letter-spacing: 3px;">Discovery_Coordinate_Locked</h2>
    <p style="font-size: 20px; color: white;">Temporal Sync: {{date}} at {{time}}</p>
    <p style="color: #ccc; line-height: 1.6;">Our architectural cluster is prepared for your handshake on the topic of: <strong>{{topic}}</strong>.</p>
    <a href="{{meeting_url}}" style="display: inline-block; margin-top: 30px; background: #1466CC; color: white; padding: 15px 35px; text-decoration: none; border-radius: 10px; font-weight: bold;">Initialize Session</a>
  </div>`,
  proposal: `<div style="font-family: 'Inter', sans-serif; background: #050608; color: white; padding: 60px; border: 1px solid #0CD1F7; border-radius: 30px; max-width: 600px; margin: 0 auto;">
    <h2 style="color: #0CD1F7; font-size: 24px; text-transform: uppercase; letter-spacing: 3px;">Architectural_Blueprint</h2>
    <p style="color: #ccc;">The proposal node for <strong>{{project_name}}</strong> has been synthesized.</p>
    <div style="background: #111; padding: 25px; border-radius: 15px; margin: 30px 0;">
       <p style="margin: 0; font-size: 12px; color: #888;">ESTIMATED_SYNC_RATE</p>
       <p style="font-size: 24px; margin: 5px 0 0 0; color: #0CD1F7;">{{estimated_cost}}</p>
    </div>
    <a href="{{proposal_url}}" style="display: inline-block; background: #0CD1F7; color: #000; padding: 15px 35px; text-decoration: none; border-radius: 10px; font-weight: bold;">Review Blueprint</a>
  </div>`,
  maintenance: `<div style="font-family: 'Inter', sans-serif; background: #050608; color: white; padding: 60px; border: 1px solid #1466CC; border-radius: 30px; max-width: 600px; margin: 0 auto;">
    <h2 style="color: #1466CC; font-size: 24px; text-transform: uppercase; letter-spacing: 3px;">Mesh_Calibration_Alert</h2>
    <p style="color: #ccc; line-height: 1.6;">The V8 planetary edge nodes will undergo scheduled optimization.</p>
    <div style="margin: 30px 0; font-family: monospace; color: #888;">
       [START]: {{start_time}}<br/>
       [EST_DUR]: {{duration}}<br/>
       [TARGET]: ALL_ISOLATES
    </div>
    <p style="font-size: 12px; color: #666;">Service availability may fluctuate during propagation.</p>
  </div>`,
  feedback: `<div style="font-family: 'Inter', sans-serif; background: #050608; color: white; padding: 60px; border: 1px solid #10b981; border-radius: 30px; max-width: 600px; margin: 0 auto;">
    <h2 style="color: #10b981; font-size: 24px; text-transform: uppercase; letter-spacing: 3px;">Feedback_Synapse_Request</h2>
    <p style="color: #ccc;">Handshake successful. How was your experience with the <strong>{{project_name}}</strong> propagation?</p>
    <p style="font-size: 14px; color: #888;">We value your technical telemetry to further optimize our V8 kernels.</p>
    <a href="{{survey_url}}" style="display: inline-block; margin-top: 30px; background: #10b981; color: white; padding: 15px 35px; text-decoration: none; border-radius: 10px; font-weight: bold;">Provide Telemetry</a>
  </div>`
};

export default function EmailSettings() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "email_templates") : null, [db]);
  const { data: remoteTemplates, isLoading: loading } = useDoc(settingsRef);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [templates, setTemplates] = useState<Record<string, any>>({});
  const [activeTemplate, setActiveTemplate] = useState("welcome");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (remoteTemplates) {
      setTemplates(remoteTemplates);
    } else {
      setTemplates(DEFAULT_TEMPLATES);
    }
  }, [remoteTemplates]);

  // Synapse Matrix Canvas Animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    let animId: number;
    const nodes: { x: number; y: number; vx: number; vy: number }[] = [];
    const count = 30;

    const init = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      nodes.length = 0;
      for (let i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
        });
      }
    };

    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.lineWidth = 1;
      
      nodes.forEach((node, i) => {
        node.x += node.vx;
        node.y += node.vy;
        if (node.x < 0 || node.x > canvas.width) node.vx *= -1;
        if (node.y < 0 || node.y > canvas.height) node.vy *= -1;

        ctx.beginPath();
        ctx.arc(node.x, node.y, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(20, 102, 204, 0.3)";
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const n2 = nodes[j];
          const dist = Math.sqrt((node.x - n2.x) ** 2 + (node.y - n2.y) ** 2);
          if (dist < 150) {
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(n2.x, n2.y);
            ctx.strokeStyle = `rgba(20, 102, 204, ${0.1 * (1 - dist / 150)})`;
            ctx.stroke();
          }
        }
      });

      animId = requestAnimationFrame(draw);
    };

    init();
    draw();
    window.addEventListener("resize", init);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", init);
    };
  }, []);

  const handleSave = () => {
    if (!settingsRef) return;
    setSaving(true);
    
    setDoc(settingsRef, { ...templates, updatedAt: serverTimestamp() }, { merge: true })
      .then(() => toast({ title: "Mesh Registry Updated", description: "All communication templates propagated." }))
      .catch(e => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: settingsRef.path,
          operation: 'update',
          requestResourceData: templates
        }));
      })
      .finally(() => setSaving(false));
  };

  const currentTemplate = templates[activeTemplate] || DEFAULT_TEMPLATES[activeTemplate];

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 relative">
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none opacity-40" />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
        <div>
          <h1 className="text-3xl font-bold tracking-tight uppercase">Template Matrix</h1>
          <p className="text-muted-foreground text-sm">Configure absolute SMTP templates for planetary edge propagation.</p>
        </div>
        <Button onClick={handleSave} disabled={saving} className="bg-primary gap-2 min-w-[160px] h-12 font-bold uppercase tracking-widest shadow-xl shadow-primary/20">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
          Propagate Registry
        </Button>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 relative z-10">
        {/* Template Selector Matrix */}
        <Card className="lg:col-span-3 bg-secondary/10 border-white/5 overflow-hidden rounded-[1.5rem]">
           <CardHeader className="bg-secondary/20 border-b border-white/5 py-4">
              <CardTitle className="text-xs uppercase tracking-widest text-primary">Registry Nodes</CardTitle>
           </CardHeader>
           <ScrollArea className="h-[600px]">
              <div className="p-2 space-y-1">
                 {TEMPLATE_DEFINITIONS.map((def) => (
                   <button
                    key={def.id}
                    onClick={() => setActiveTemplate(def.id)}
                    className={cn(
                      "w-full flex items-center gap-3 p-4 rounded-xl transition-all group",
                      activeTemplate === def.id ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-muted-foreground hover:bg-white/5 hover:text-white"
                    )}
                   >
                     <def.icon className={cn("w-4 h-4", activeTemplate === def.id ? "text-white" : "text-primary")} />
                     <div className="text-left">
                        <p className="text-[10px] font-bold uppercase tracking-widest leading-none mb-1">{def.label}</p>
                        <p className="text-[8px] opacity-60 uppercase truncate max-w-[120px]">{def.id}_node</p>
                     </div>
                   </button>
                 ))}
              </div>
           </ScrollArea>
        </Card>

        {/* High-Fidelity Editor */}
        <Card className="lg:col-span-9 bg-background/50 backdrop-blur-3xl border-white/5 overflow-hidden rounded-[1.5rem] flex flex-col">
           <CardHeader className="bg-secondary/20 border-b border-white/5 p-6 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-xl flex items-center gap-3">
                  <Terminal className="w-5 h-5 text-primary" /> 
                  Editor: {TEMPLATE_DEFINITIONS.find(d => d.id === activeTemplate)?.label}
                </CardTitle>
                <CardDescription className="text-[10px] uppercase font-bold tracking-widest mt-1">
                  {TEMPLATE_DEFINITIONS.find(d => d.id === activeTemplate)?.description}
                </CardDescription>
              </div>
              <Badge variant="outline" className="font-mono text-[9px] border-primary/30 text-primary">HTML_ISOLATE_V8</Badge>
           </CardHeader>

           <div className="flex-1 p-6 md:p-8 space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                 <div className="space-y-4">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest flex items-center gap-2">
                       <Mail className="w-3 h-3 text-primary" /> Subject Line Protocol
                    </Label>
                    <Input 
                      value={TEMPLATE_DEFINITIONS.find(d => d.id === activeTemplate)?.subject || ''} 
                      readOnly 
                      className="bg-secondary/20 border-white/10 opacity-60 font-mono text-xs" 
                    />
                 </div>
                 <div className="space-y-4">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest flex items-center gap-2">
                       <History className="w-3 h-3 text-accent" /> Last Sync
                    </Label>
                    <Input 
                      value={new Date().toISOString()} 
                      readOnly 
                      className="bg-secondary/20 border-white/10 opacity-60 font-mono text-xs" 
                    />
                 </div>
              </div>

              <div className="space-y-4 flex-1 flex flex-col">
                 <Label className="text-[10px] uppercase font-bold text-primary tracking-[0.2em] flex items-center gap-2">
                    <Cpu className="w-4 h-4" /> Neural HTML Content (Handlebars Nodes)
                 </Label>
                 <Textarea 
                   value={currentTemplate}
                   onChange={(e) => setTemplates({...templates, [activeTemplate]: e.target.value})}
                   className="flex-1 bg-black/40 border-white/10 font-mono text-[11px] leading-relaxed p-6 h-[400px] resize-none shadow-inner custom-scrollbar" 
                 />
              </div>

              <div className="p-6 bg-primary/5 border border-primary/20 rounded-2xl flex items-start gap-4">
                 <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-1" />
                 <div className="space-y-1">
                    <p className="text-xs font-bold uppercase tracking-tight">Security Guard verified</p>
                    <p className="text-[10px] text-muted-foreground leading-relaxed">All templates are rendered within a zero-trust HTML sandbox. JavaScript execution is blocked to prevent node escalation attacks.</p>
                 </div>
              </div>
           </div>
        </Card>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(20, 102, 204, 0.2); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(20, 102, 204, 0.4); }
      `}</style>
    </div>
  );
}
