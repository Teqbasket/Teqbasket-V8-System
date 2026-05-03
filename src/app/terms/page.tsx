'use client';

import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Gavel, Zap, Shield, Cpu, Scale } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background selection:bg-primary">
      <Navbar />
      <main className="pt-32 pb-24 md:pt-48">
        <div className="max-w-4xl mx-auto px-6">
          <div className="mb-16">
            <div className="flex items-center gap-3 text-primary mb-6">
              <Scale className="w-6 h-6" />
              <span className="font-bold uppercase tracking-[0.4em] text-xs">Mesh Framework v4.2</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-editorial tracking-tighter uppercase mb-6 leading-none">
              Terms of <span className="text-primary">Mesh</span>
            </h1>
            <p className="text-muted-foreground text-lg md:text-xl font-light leading-relaxed">
              Operational constraints and legal kernels governing your engagement with the Teqbasket V8 Ecosystem.
            </p>
          </div>

          <div className="space-y-12 md:space-y-20">
            <Section 
              icon={Cpu}
              title="License Propagation"
              content="All technical kernels and digital assets acquired through our marketplace are granted under a Standard Mesh License unless specified otherwise. Redistribution of raw source nodes is strictly prohibited."
            />
            <Section 
              icon={Zap}
              title="Uptime Commitments"
              content="While we strive for 99.999% uptime, we are not liable for regional edge node failures caused by planetary solar activity or cosmic interference beyond our architectural control."
            />
            <Section 
              icon={Shield}
              title="Zero-Trust Compliance"
              content="Users are responsible for maintaining the security of their identity passcodes. Any unauthorized handshake detected originating from your node may result in immediate cluster isolation."
            />
            <Section 
              icon={Gavel}
              title="Dispute Resolution"
              content="Any architectural discrepancies or legal conflicts shall be resolved through automated neural arbitration before progressing to terrestrial court nodes."
            />
          </div>

          <div className="mt-20 p-10 bg-primary/5 border border-primary/20 rounded-[2.5rem] relative overflow-hidden">
             <div className="absolute top-0 right-0 p-8 opacity-10">
                <Scale className="w-20 h-20 text-primary" />
             </div>
             <p className="text-sm font-bold uppercase tracking-widest mb-4">Acceptance Handshake</p>
             <p className="text-muted-foreground text-sm leading-relaxed font-light">
               By accessing the terminal or initializing a service protocol, you unequivocally accept these terms and conditions across all planetary regions.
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