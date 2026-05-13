"use client";

import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { 
  Zap, 
  CalendarCheck, 
  FileText, 
  ShoppingBag, 
  Sparkles,
  ArrowRight,
  ShieldCheck
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const DEFAULT_CARDS = [
  {
    id: "consultation",
    title: "Discovery Session",
    desc: "Schedule a high-bandwidth architectural roadmap.",
    icon: CalendarCheck,
    href: "/consultations",
    color: "text-primary",
    bgColor: "bg-primary/10"
  },
  {
    id: "estimate",
    title: "Project Estimate",
    desc: "Synthesize a technical cost projection for your mesh.",
    icon: FileText,
    href: "/estimate",
    color: "text-accent",
    bgColor: "bg-accent/10"
  },
  {
    id: "marketplace",
    title: "V8 Marketplace",
    desc: "Acquire production-grade kernels and UI systems.",
    icon: ShoppingBag,
    href: "/marketplace",
    color: "text-indigo-400",
    bgColor: "bg-indigo-400/10"
  },
  {
    id: "assistant",
    title: "TEQ Assistant",
    desc: "Orchestrate your inquiry via agentic AI pipelines.",
    icon: Sparkles,
    href: "/ai-assistant",
    color: "text-green-500",
    bgColor: "bg-green-500/10"
  },
  {
    id: "identity",
    title: "Identity Mesh",
    desc: "Establish your professional profile in the V8 ecosystem.",
    icon: ShieldCheck,
    href: "/register",
    color: "text-primary",
    bgColor: "bg-primary/10"
  }
];

export function HowCanWeHelp() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const displayTitle = settings?.helpTitle || "How Can We";
  const displayAccent = settings?.helpAccent || "Help You?";
  const displaySubtitle = settings?.helpSubtitle || "Select a protocol to initialize your journey through the high-performance V8 ecosystem.";

  const cards = [
    {
      ...DEFAULT_CARDS[0],
      title: settings?.helpCard1Title || DEFAULT_CARDS[0].title,
      desc: settings?.helpCard1Desc || DEFAULT_CARDS[0].desc,
    },
    {
      ...DEFAULT_CARDS[1],
      title: settings?.helpCard2Title || DEFAULT_CARDS[1].title,
      desc: settings?.helpCard2Desc || DEFAULT_CARDS[1].desc,
    },
    {
      ...DEFAULT_CARDS[2],
      title: settings?.helpCard3Title || DEFAULT_CARDS[2].title,
      desc: settings?.helpCard3Desc || DEFAULT_CARDS[2].desc,
    },
    {
      ...DEFAULT_CARDS[3],
      title: settings?.helpCard4Title || DEFAULT_CARDS[3].title,
      desc: settings?.helpCard4Desc || DEFAULT_CARDS[3].desc,
    },
    {
      ...DEFAULT_CARDS[4],
      title: settings?.helpCard5Title || DEFAULT_CARDS[4].title,
      desc: settings?.helpCard5Desc || DEFAULT_CARDS[4].desc,
    }
  ];

  return (
    <section className="py-20 md:py-32 lg:py-40 bg-background relative overflow-hidden border-t border-white/5">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-primary/[0.02] blur-[150px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="text-center mb-16 md:mb-24 lg:mb-32">
          <div className="flex items-center justify-center gap-3 text-primary mb-6">
            <Zap className="w-5 h-5 fill-current" />
            <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">User Protocol Selection</span>
          </div>
          <h2 className="text-4xl sm:text-7xl lg:text-[9rem] xl:text-[11rem] font-editorial tracking-tighter uppercase mb-6 leading-none">
            {displayTitle} <span className="text-primary">{displayAccent}</span>
          </h2>
          <p className="text-sm md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed font-light">
            {displaySubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {cards.map((card) => (
            <Link 
              key={card.id} 
              href={card.href}
              className="group p-8 bg-secondary/10 border border-white/5 rounded-[2rem] hover:border-primary/40 transition-all duration-500 tech-card-glow flex flex-col justify-between min-h-[320px]"
            >
              <div className="relative z-10">
                <div className={cn("p-4 rounded-2xl w-fit mb-8 group-hover:scale-110 transition-transform duration-500", card.bgColor)}>
                  <card.icon className={cn("w-8 h-8", card.color)} />
                </div>
                <h3 className="text-2xl font-headline font-bold uppercase tracking-tight mb-4 group-hover:text-primary transition-colors">{card.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed font-light">
                  {card.desc}
                </p>
              </div>

              <div className="pt-6 border-t border-white/5 flex items-center justify-between relative z-10">
                 <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest font-bold">Protocol_v4.2</span>
                 <ArrowRight className="w-5 h-5 text-primary opacity-0 group-hover:opacity-100 -translate-x-4 group-hover:translate-x-0 transition-all" />
              </div>
              
              <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-primary/[0.03] to-transparent opacity-0 group-hover:opacity-10 transition-opacity duration-700" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
