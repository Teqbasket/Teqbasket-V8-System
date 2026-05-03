'use client';

import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { ShieldCheck, Lock, Eye, Globe, Terminal, Cpu } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background selection:bg-primary">
      <Navbar />
      <main className="pt-32 pb-24 md:pt-48">
        <div className="max-w-4xl mx-auto px-6">
          <div className="mb-16">
            <div className="flex items-center gap-3 text-primary mb-6">
              <ShieldCheck className="w-6 h-6" />
              <span className="font-bold uppercase tracking-[0.4em] text-xs">Security Protocol v1.0.4</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-editorial tracking-tighter uppercase mb-6 leading-none">
              Privacy <span className="text-primary">Policy</span>
            </h1>
            <p className="text-muted-foreground text-lg md:text-xl font-light leading-relaxed">
              Our zero-trust data handling methodology ensures your identity nodes and neural packets remain encrypted across the planetary mesh.
            </p>
          </div>

          <div className="space-y-12 md:space-y-20">
            <Section 
              icon={Cpu}
              title="Identity Node Ingestion"
              content="When you establish a connection with our V8 mesh, we collect essential identity telemetry including your name, neural inbox address, and enterprise cluster details. This data is strictly used for architectural coordination and portal authentication."
            />
            <Section 
              icon={Globe}
              title="Planetary Tracking"
              content="We utilize cookie kernels and edge telemetry to monitor network latency and optimize technical delivery. This diagnostic data helps us maintain absolute performance across all planetary edge nodes."
            />
            <Section 
              icon={Lock}
              title="Zero-Trust Encryption"
              content="All data packets are secured using 256-bit mesh encryption protocols. We do not store financial credentials; all transactions are routed through verified third-party payment tunnels (e.g., Stripe) under absolute security."
            />
            <Section 
              icon={Eye}
              title="Node Transparency"
              content="You maintain full authority over your identity node. You may request a complete data export or terminate your connection with the mesh at any time through your Client Portal settings."
            />
            <Section 
              icon={Terminal}
              title="Protocol Updates"
              content="As we scale our infrastructure, this security protocol may undergo scheduled maintenance. We will propagate notifications of significant updates via your registered neural inbox."
            />
          </div>

          <div className="mt-20 p-8 bg-secondary/10 border border-white/5 rounded-3xl flex items-start gap-6">
            <div className="p-3 bg-primary/10 rounded-xl">
              <ShieldCheck className="w-6 h-6 text-primary" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-bold uppercase tracking-tight">Verified Protocol</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                This document is a legally binding architectural handshake between your node and Teqbasket Solutions. Last propagation sync: October 2024.
              </p>
            </div>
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