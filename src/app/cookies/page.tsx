'use client';

import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Database, Zap, Cpu, Search, Activity } from "lucide-react";

export default function CookiesPage() {
  return (
    <div className="min-h-screen bg-background selection:bg-primary">
      <Navbar />
      <main className="pt-32 pb-24 md:pt-48">
        <div className="max-w-4xl mx-auto px-6">
          <div className="mb-16">
            <div className="flex items-center gap-3 text-primary mb-6">
              <Database className="w-6 h-6" />
              <span className="font-bold uppercase tracking-[0.4em] text-xs">Node Memory Registry</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-editorial tracking-tighter uppercase mb-6 leading-none">
              Cookie <span className="text-primary">Kernels</span>
            </h1>
            <p className="text-muted-foreground text-lg md:text-xl font-light leading-relaxed">
              Understanding the temporary storage nodes used to optimize your digital flow and planetary edge hydration.
            </p>
          </div>

          <div className="space-y-12 md:space-y-20">
            <Section 
              icon={Cpu}
              title="Core Session Kernels"
              content="Essential tokens used to maintain your identity handshake while traversing the mesh. These are required for portal access and secure administrative terminal operations."
            />
            <Section 
              icon={Zap}
              title="Acceleration Cookies"
              content="Nodes used to store technical preferences and cached UI layouts, reducing latency and ensuring instant hydration upon return to the ecosystem."
            />
            <Section 
              icon={Activity}
              title="Telemetry Nodes"
              content="Anonymized performance metrics used to monitor global mesh health. We track planetary location nodes only to route you to the nearest edge isolate."
            />
            <Section 
              icon={Search}
              title="Optimization Handshakes"
              content="Temporary markers used to analyze how users navigate our technical catalogs, allowing us to de-prioritize dormant routes and optimize active pathways."
            />
          </div>

          <div className="mt-20 p-8 bg-secondary/10 border border-white/5 rounded-3xl">
             <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-4">Management Protocol</h4>
             <p className="text-sm text-muted-foreground leading-relaxed font-light">
               You can terminate these local kernels through your browser's registry settings. However, doing so may cause node resolve errors and degrade your hydration velocity.
             </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function Section({ icon: Icon, title, content }: { icon: any, title: string, content: string }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 text-primary">
        <div className="p-2 bg-secondary/30 border border-white/10 rounded-lg">
          <Icon className="w-5 h-5" />
        </div>
        <h2 className="text-2xl md:text-3xl font-headline font-bold uppercase tracking-tight">{title}</h2>
      </div>
      <p className="text-muted-foreground text-base md:text-lg leading-relaxed font-light pl-2 border-l border-white/5">
        {content}
      </p>
    </div>
  );
}