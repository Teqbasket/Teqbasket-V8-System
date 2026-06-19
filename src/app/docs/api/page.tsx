'use client';

import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Code, 
  Terminal, 
  Cpu, 
  ShieldCheck, 
  Globe, 
  Zap, 
  Copy, 
  CheckCircle2, 
  Database,
  ArrowLeft,
  Share2,
  Server,
  Lock,
  Activity
} from "lucide-react";
import { useState } from 'react';
import Link from 'next/link';
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function APIDocumentation() {
  const [copied, setCopied] = useState(false);
  const endpoint = "https://teqbasket.com/api/v8/registry";

  const handleCopy = () => {
    navigator.clipboard.writeText(endpoint);
    setCopied(true);
    toast({ title: "Endpoint Synchronized", description: "API path copied to clipboard mesh." });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30">
      <Navbar />
      
      <main className="pt-32 pb-24 px-6">
        <div className="max-w-5xl mx-auto space-y-16">
          
          {/* Header Node */}
          <div className="space-y-6">
            <Link href="/developer-support">
              <Button variant="ghost" className="text-muted-foreground hover:text-foreground -ml-4 gap-2 mb-4 group">
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> 
                <span className="text-[10px] uppercase font-bold tracking-widest">Back to Support</span>
              </Button>
            </Link>
            <div className="flex items-center gap-3 text-primary">
              <Server className="w-6 h-6 animate-pulse" />
              <span className="font-bold uppercase tracking-[0.4em] text-xs">Architectural API Reference v1.0</span>
            </div>
            <h1 className="text-4xl md:text-7xl font-headline font-bold uppercase tracking-tighter leading-none">
              V8 Mesh <span className="text-primary">Gateway</span>
            </h1>
            <p className="text-muted-foreground text-lg md:text-xl font-light leading-relaxed max-w-3xl">
              High-performance ingress node for external applications to synchronize with the Teqbasket capability and project registries.
            </p>
          </div>

          {/* Primary Endpoint Mesh */}
          <div className="space-y-10">
            <div className="p-8 bg-secondary/10 border border-border rounded-[2rem] shadow-2xl relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform duration-700">
                  <Globe className="w-32 h-32 text-primary" />
               </div>
               
               <div className="relative z-10 space-y-8">
                  <div className="flex items-center gap-4">
                     <Badge className="bg-green-500 text-black font-bold px-4 py-1.5 rounded-lg text-xs">GET</Badge>
                     <code className="text-primary font-mono text-xs md:text-lg lg:text-xl tracking-tight bg-background/40 px-6 py-2 rounded-xl border border-border truncate flex-1">
                        /api/v8/registry
                     </code>
                     <Button onClick={handleCopy} size="icon" variant="outline" className="h-14 w-14 rounded-2xl border-border hover:bg-primary hover:text-white transition-all shadow-xl">
                        {copied ? <CheckCircle2 className="w-6 h-6 text-green-500" /> : <Copy className="w-6 h-6" />}
                     </Button>
                  </div>

                  <div className="grid md:grid-cols-3 gap-6 pt-4">
                    <SpecNode label="Auth_Protocol" value="PUBLIC_ZERO_TRUST" icon={ShieldCheck} color="text-accent" />
                    <SpecNode label="Response_Format" value="APPLICATION_JSON" icon={Terminal} color="text-primary" />
                    <SpecNode label="CORS_Policy" value="CROSS_ORIGIN_STABLE" icon={Share2} color="text-green-500" />
                  </div>
               </div>
            </div>

            {/* Request Schema Matrix */}
            <div className="grid lg:grid-cols-2 gap-8">
               <div className="space-y-6">
                  <h3 className="text-2xl font-headline font-bold uppercase tracking-tight flex items-center gap-3">
                     <Lock className="w-6 h-6 text-primary" /> Access Policy
                  </h3>
                  <div className="p-8 bg-secondary/10 border border-border rounded-[2rem] space-y-6">
                     <p className="text-muted-foreground leading-relaxed font-light text-sm">
                       This endpoint is architected for absolute public transparency of featured nodes. No API key is required for initial synchronization.
                     </p>
                     <ul className="space-y-4">
                        <li className="flex items-start gap-3">
                           <Zap className="w-4 h-4 text-primary shrink-0 mt-1" />
                           <p className="text-xs text-muted-foreground"><span className="text-foreground font-bold">Rate Limit:</span> 1,000 requests / T-MINUS 1 Hour per node IP.</p>
                        </li>
                        <li className="flex items-start gap-3">
                           <Zap className="w-4 h-4 text-primary shrink-0 mt-1" />
                           <p className="text-xs text-muted-foreground"><span className="text-foreground font-bold">Edge Caching:</span> Automated 60-second propagation delay across planetary isolates.</p>
                        </li>
                     </ul>
                  </div>
               </div>

               <div className="space-y-6">
                  <h3 className="text-2xl font-headline font-bold uppercase tracking-tight flex items-center gap-3">
                     <Database className="w-6 h-6 text-accent" /> Schema Definition
                  </h3>
                  <div className="p-8 bg-secondary/10 border border-border rounded-[2rem] space-y-4">
                     <SchemaItem field="protocol" type="string" desc="Handshake version identifier." />
                     <SchemaItem field="registry.services" type="array" desc="Collection of active capability nodes." />
                     <SchemaItem field="registry.projects" type="array" desc="Collection of verified case studies." />
                     <SchemaItem field="telemetry.latency" type="string" desc="Real-time mesh sync latency." />
                  </div>
               </div>
            </div>

            {/* Response Payload Preview */}
            <div className="space-y-6">
               <h3 className="text-2xl font-headline font-bold uppercase tracking-tight flex items-center gap-3">
                  <Activity className="w-6 h-6 text-green-500" /> Response_Payload
               </h3>
               <div className="bg-secondary/20 border border-border rounded-[2rem] p-8 lg:p-12 shadow-inner relative group">
                  <div className="absolute top-8 right-8 p-3 bg-background/50 rounded-xl border border-border text-[8px] font-mono text-muted-foreground uppercase tracking-widest">
                     application/json
                  </div>
                  <pre className="font-mono text-[10px] md:text-sm text-primary/80 leading-relaxed overflow-x-auto whitespace-pre">
{`{
  "protocol": "V8_EXTERNAL_SYNC",
  "status": "SYNCHRONIZED",
  "timestamp": "2024-10-24T14:42:00.000Z",
  "registry": {
    "services": [
      {
        "id": "v8-cloud-mesh",
        "title": "V8 Cloud Mesh",
        "category": "Cloud Solutions",
        "pricing": "From $1,500"
      }
    ],
    "projects": [
      {
        "id": "global-ecommerce-hub",
        "title": "Global E-commerce Hub",
        "client": "Retail Core"
      }
    ]
  },
  "telemetry": {
    "latency": "14ms",
    "mesh_health": "OPTIMAL"
  }
}`}
                  </pre>
               </div>
            </div>
          </div>

          <div className="p-10 bg-primary/5 border border-primary/20 rounded-[3rem] text-center space-y-6 shadow-2xl relative overflow-hidden group">
             <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.05] to-transparent pointer-events-none" />
             <Cpu className="w-12 h-12 text-primary mx-auto animate-spin" style={{ animationDuration: '8s' }} />
             <h4 className="text-xl md:text-3xl font-headline font-bold uppercase tracking-tight">Need Advanced <span className="text-primary">Integrations?</span></h4>
             <p className="text-sm md:text-lg text-muted-foreground leading-relaxed font-light max-w-2xl mx-auto">
                For authenticated write access, private registry nodes, or customized V8 isolate provisioning, please initialize a direct developer handshake.
             </p>
             <Link href="/developer-support">
                <Button className="h-14 px-10 rounded-full bg-primary text-white hover:bg-accent transition-all font-bold uppercase tracking-widest text-xs shadow-xl">
                   Initialize Triage Handshake
                </Button>
             </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function SpecNode({ label, value, icon: Icon, color }: any) {
  return (
    <div className="p-4 bg-background/50 border border-border rounded-2xl space-y-1">
       <div className="flex items-center gap-2 mb-1">
          <Icon className={cn("w-3 h-3", color)} />
          <span className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest">{label}</span>
       </div>
       <p className="text-[10px] font-mono font-bold text-foreground uppercase truncate">{value}</p>
    </div>
  );
}

function SchemaItem({ field, type, desc }: any) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-border last:border-0 group">
       <div className="space-y-1">
          <code className="text-xs font-bold text-primary">{field}</code>
          <p className="text-[10px] text-muted-foreground font-light">{desc}</p>
       </div>
       <Badge variant="outline" className="text-[8px] font-mono uppercase tracking-tighter group-hover:bg-primary/10 transition-colors">{type}</Badge>
    </div>
  );
}
