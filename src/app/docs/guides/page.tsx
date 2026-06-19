'use client';

import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Layers, 
  Terminal, 
  Cpu, 
  Zap, 
  Copy, 
  CheckCircle2, 
  ArrowLeft,
  Code,
  Globe,
  RefreshCcw,
  ShieldCheck,
  ChevronRight,
  Database
} from "lucide-react";
import { useState } from 'react';
import Link from 'next/link';
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function IntegrationGuides() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast({ title: "Node Synchronized", description: "Code snippet copied to clipboard mesh." });
    setTimeout(() => setCopiedId(null), 2000);
  };

  const REACT_EXAMPLE = `// 1. Define the Registry Node
const TEQ_MESH_ENDPOINT = "https://teqbasket.com/api/v8/registry";

export function ExternalCapabilityRegistry() {
  const [data, setData] = useState(null);

  useEffect(() => {
    // 2. Initialize Handshake
    fetch(TEQ_MESH_ENDPOINT)
      .then(res => res.json())
      .then(payload => setData(payload.registry));
  }, []);

  if (!data) return <p>Syncing_Mesh...</p>;

  return (
    <div className="grid gap-4">
      {data.services.map(node => (
        <div key={node.id} className="p-6 border rounded-xl">
           <h3>{node.title}</h3>
           <p>{node.pricing}</p>
        </div>
      ))}
    </div>
  );
}`;

  const VANILLA_EXAMPLE = `// 1. Establish Ingress
const endpoint = "https://teqbasket.com/api/v8/registry";

async function syncV8Registry() {
  const response = await fetch(endpoint);
  const { registry } = await response.json();
  
  const container = document.getElementById('teq-mesh');
  
  // 2. Hydrate DOM Nodes
  registry.services.forEach(node => {
    const el = document.createElement('div');
    el.innerHTML = \`<h3>\${node.title}</h3>\`;
    container.appendChild(el);
  });
}

syncV8Registry();`;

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
            <div className="flex items-center gap-3 text-accent">
              <Layers className="w-6 h-6" />
              <span className="font-bold uppercase tracking-[0.4em] text-xs">V8 Integration Blueprints v1.0</span>
            </div>
            <h1 className="text-4xl md:text-7xl font-headline font-bold uppercase tracking-tighter leading-none">
              Installation <span className="text-primary">Guides</span>
            </h1>
            <p className="text-muted-foreground text-lg md:text-xl font-light leading-relaxed max-w-3xl">
              Absolute protocols for synchronizing external technical stacks with the Teqbasket global registry isolates.
            </p>
          </div>

          {/* Guide Steps Mesh */}
          <div className="space-y-20">
            
            {/* Step 01 */}
            <div className="grid lg:grid-cols-12 gap-8 lg:gap-16 items-start">
               <div className="lg:col-span-4 space-y-6 sticky top-32">
                  <Badge variant="outline" className="border-primary/40 text-primary font-mono text-[10px] px-3 py-1">PHASE_01</Badge>
                  <h2 className="text-3xl font-headline font-bold uppercase tracking-tight">Handshake <span className="text-primary">Protocol</span></h2>
                  <p className="text-muted-foreground text-sm leading-relaxed font-light">
                     The first phase involves establishing a secure GET request to our public edge isolate. No API keys are required for the public read-mesh.
                  </p>
                  <div className="flex items-center gap-3 text-green-500">
                     <ShieldCheck className="w-4 h-4" />
                     <span className="text-[8px] font-bold uppercase tracking-[0.2em]">CORS_AUTHORIZED</span>
                  </div>
               </div>
               <div className="lg:col-span-8">
                  <div className="bg-secondary/10 border border-border rounded-[2rem] p-8 relative overflow-hidden group shadow-xl">
                     <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-2">
                           <Globe className="w-4 h-4 text-primary" />
                           <span className="text-[10px] font-mono text-muted-foreground uppercase">Target_Node: /api/v8/registry</span>
                        </div>
                        <Button onClick={() => handleCopy("https://teqbasket.com/api/v8/registry", "endpoint")} size="icon" variant="ghost" className="h-8 w-8 hover:bg-primary hover:text-white">
                           {copiedId === "endpoint" ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                        </Button>
                     </div>
                     <code className="text-xs md:text-sm text-primary/90 font-mono break-all bg-background/50 p-4 rounded-xl border border-border block">
                        https://teqbasket.com/api/v8/registry
                     </code>
                  </div>
               </div>
            </div>

            {/* Step 02 */}
            <div className="grid lg:grid-cols-12 gap-8 lg:gap-16 items-start">
               <div className="lg:col-span-4 space-y-6 sticky top-32">
                  <Badge variant="outline" className="border-accent/40 text-accent font-mono text-[10px] px-3 py-1">PHASE_02</Badge>
                  <h2 className="text-3xl font-headline font-bold uppercase tracking-tight">React <span className="text-accent">Hydration</span></h2>
                  <p className="text-muted-foreground text-sm leading-relaxed font-light">
                     Use a standard `useEffect` or `useQuery` hook to ingest the technical DNA. Map the `services` array to your UI components.
                  </p>
                  <div className="p-4 bg-accent/5 border border-accent/20 rounded-xl space-y-2">
                     <Zap className="w-4 h-4 text-accent" />
                     <p className="text-[10px] text-muted-foreground font-light italic">"Ensure your component handles the loading state to prevent layout shift during mesh sync."</p>
                  </div>
               </div>
               <div className="lg:col-span-8">
                  <div className="bg-secondary/10 border border-border rounded-[2rem] p-8 relative overflow-hidden group shadow-xl">
                     <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-2">
                           <Code className="w-4 h-4 text-accent" />
                           <span className="text-[10px] font-mono text-muted-foreground uppercase">React_Implementation.tsx</span>
                        </div>
                        <Button onClick={() => handleCopy(REACT_EXAMPLE, "react")} size="icon" variant="ghost" className="h-8 w-8 hover:bg-primary hover:text-white">
                           {copiedId === "react" ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                        </Button>
                     </div>
                     <pre className="font-mono text-[11px] text-primary/80 leading-relaxed overflow-x-auto bg-background/50 p-6 rounded-xl border border-border">
                        {REACT_EXAMPLE}
                     </pre>
                  </div>
               </div>
            </div>

            {/* Step 03 */}
            <div className="grid lg:grid-cols-12 gap-8 lg:gap-16 items-start">
               <div className="lg:col-span-4 space-y-6 sticky top-32">
                  <Badge variant="outline" className="border-primary/40 text-primary font-mono text-[10px] px-3 py-1">PHASE_03</Badge>
                  <h2 className="text-3xl font-headline font-bold uppercase tracking-tight">Vanilla <span className="text-primary">Ingression</span></h2>
                  <p className="text-muted-foreground text-sm leading-relaxed font-light">
                     For legacy or non-React environments, use an `async` function to fetch and hydrate the DOM via standard template literals.
                  </p>
               </div>
               <div className="lg:col-span-8">
                  <div className="bg-secondary/10 border border-border rounded-[2rem] p-8 relative overflow-hidden group shadow-xl">
                     <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-2">
                           <Terminal className="w-4 h-4 text-primary" />
                           <span className="text-[10px] font-mono text-muted-foreground uppercase">Standard_Sync.js</span>
                        </div>
                        <Button onClick={() => handleCopy(VANILLA_EXAMPLE, "vanilla")} size="icon" variant="ghost" className="h-8 w-8 hover:bg-primary hover:text-white">
                           {copiedId === "vanilla" ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                        </Button>
                     </div>
                     <pre className="font-mono text-[11px] text-primary/80 leading-relaxed overflow-x-auto bg-background/50 p-6 rounded-xl border border-border">
                        {VANILLA_EXAMPLE}
                     </pre>
                  </div>
               </div>
            </div>

          </div>

          {/* Final Call to Action */}
          <div className="p-10 lg:p-20 bg-primary/5 border border-primary/20 rounded-[3rem] text-center space-y-10 relative overflow-hidden shadow-2xl">
             <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.05] to-transparent pointer-events-none" />
             <div className="max-w-2xl mx-auto space-y-6">
                <Cpu className="w-12 h-12 text-primary mx-auto animate-pulse" />
                <h2 className="text-3xl lg:text-5xl font-headline font-bold uppercase tracking-tight text-foreground">Need Absolute <span className="text-primary">Performance?</span></h2>
                <p className="text-muted-foreground text-lg font-light leading-relaxed">
                   If your project requires high-bandwidth V8 isolate provisioning or private registry read/write access, please initialize a direct architectural handshake.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
                   <Link href="/developer-support" className="w-full sm:w-auto">
                      <Button className="w-full h-14 px-10 rounded-full bg-primary text-white font-bold uppercase tracking-widest text-xs gap-3 shadow-xl shadow-primary/20">
                         <Zap className="w-4 h-4 fill-current" /> Initialize Support Sync
                      </Button>
                   </Link>
                   <Link href="/docs/api" className="w-full sm:w-auto">
                      <Button variant="outline" className="w-full h-14 px-10 rounded-full border-border bg-background hover:bg-secondary font-bold uppercase tracking-widest text-xs shadow-md">
                         Full API Spec <ChevronRight className="w-4 h-4" />
                      </Button>
                   </Link>
                </div>
             </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
