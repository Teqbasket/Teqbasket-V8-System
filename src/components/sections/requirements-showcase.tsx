'use client';

import { motion } from 'framer-motion';
import { 
  Calendar, 
  ClipboardList, 
  Users, 
  Rocket, 
  Code, 
  FlaskConical, 
  Search, 
  Layers, 
  FileText, 
  Briefcase, 
  MessageSquare, 
  Infinity as InfinityIcon, 
  Settings,
  Target,
  ShieldCheck,
  Info,
  ArrowRight
} from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  TooltipPortal,
} from "@/components/ui/tooltip";

const WORKFLOW_STAGES = [
  { 
    id: '01', 
    title: 'Planning', 
    icon: Calendar,
    definition: 'Defining the project roadmap, scope, and technical objectives.',
    apnAction: 'Our team aligns with your business goals to establish a clinical production schedule.'
  },
  { 
    id: '02', 
    title: 'Approval', 
    icon: ClipboardList,
    definition: 'Formal confirmation of the strategic mission blueprint.',
    apnAction: 'We verify all architectural parameters and investment nodes before initialization.'
  },
  { 
    id: '03', 
    title: 'Team Readiness', 
    icon: Users,
    definition: 'Allocation of specialized personnel to the mission mesh.',
    apnAction: 'We assign lead technical orchestrators based on your specific solution complexity.'
  },
  { 
    id: '04', 
    title: 'Activation', 
    icon: Rocket,
    definition: 'Initializing the production environment and technical bridge.',
    apnAction: 'We stabilize the core repository and configure the initial development environment.'
  },
  { 
    id: '05', 
    title: 'Development', 
    icon: Code,
    definition: 'High-fidelity architectural construction and coding cycle.',
    apnAction: 'Our engineers execute precise logic implementation and system integration.'
  },
  { 
    id: '06', 
    title: 'Testing', 
    icon: FlaskConical,
    definition: 'Forensic verification of technical integrity and performance.',
    apnAction: 'We perform edge-case validation and security audits across the entire mesh.'
  },
  { 
    id: '07', 
    title: 'Review', 
    icon: Search,
    definition: 'Periodic discovery cycles and client validation.',
    apnAction: 'We project the build in a secure staging environment for your detailed inspection.'
  },
  { 
    id: '08', 
    title: 'Completion', 
    icon: Layers,
    definition: 'Finalization and stabilization of all project deliverables.',
    apnAction: 'We verify the technical mesh is fully optimized for public propagation.'
  },
  { 
    id: '09', 
    title: 'Documents', 
    icon: FileText,
    definition: 'Generation of binary artifacts and technical manuals.',
    apnAction: 'We compile and synchronize all strategic reports and handover documents.'
  },
  { 
    id: '10', 
    title: 'Portfolio', 
    icon: Briefcase,
    definition: 'Preparation for the corporate reputation showcase.',
    apnAction: 'We architect a high-fidelity case study highlight for your successful mission.'
  },
  { 
    id: '11', 
    title: 'Feedback', 
    icon: MessageSquare,
    definition: 'Post-production analysis and reputation node capture.',
    apnAction: 'We record your operational insights to calibrate our future delivery mesh.'
  },
  { 
    id: '12', 
    title: 'DevOps', 
    icon: InfinityIcon,
    definition: 'Live propagation and infrastructure monitoring initialization.',
    apnAction: 'We handle the domain handshake and monitor real-time connectivity telemetry.'
  },
  { 
    id: '13', 
    title: 'Maintenance', 
    icon: Settings,
    definition: 'Long-term operational stability and support cycles.',
    apnAction: 'Our team provides persistent monitoring and technical refinements post-launch.'
  },
];

export function RequirementsShowcase() {
  const desktopStages = [
    ...WORKFLOW_STAGES.slice(0, 7).map((item, index) => ({ item, col: index + 1, row: 1 })),
    ...WORKFLOW_STAGES.slice(7).reverse().map((item, index) => ({ item, col: index + 2, row: 2 })),
  ];

  return (
    <section className="relative overflow-hidden bg-background py-12 sm:py-16" id="onboarding-mesh">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="mx-auto mb-9 max-w-4xl space-y-3 text-center sm:mb-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.22em] text-primary dark:border-apn-cyan/20 dark:bg-apn-cyan/10 dark:text-apn-cyan sm:text-[10px]">
            <Target className="h-3.5 w-3.5" /> Operational Discovery Path
          </div>
          <h2 className="font-headline text-2xl font-black uppercase leading-tight tracking-tight text-foreground sm:text-3xl md:text-4xl lg:text-5xl dark:text-white">
            What We Need to Get Started
          </h2>
          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            A clear, 13-step process from planning through launch and ongoing support.
          </p>
        </header>

        <TooltipProvider delayDuration={200}>
          <div className="relative hidden lg:block">
            <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[390px]" aria-hidden="true">
              <svg className="h-full w-full overflow-visible" viewBox="0 0 1000 400" preserveAspectRatio="none">
                <defs>
                  <marker id="workflow-arrow-head" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                    <path d="M0,0 L8,4 L0,8 Z" className="fill-primary dark:fill-apn-cyan" />
                  </marker>
                </defs>
                <path
                  d="M70 92 H930 Q965 92 965 125 V275 Q965 308 930 308 H215 Q175 308 145 290 Q120 275 88 275 H70 Q35 275 35 240 V130 Q35 92 70 92"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeDasharray="5 10"
                  markerEnd="url(#workflow-arrow-head)"
                  className="text-primary/25 dark:text-apn-cyan/30"
                />
                <motion.path
                  d="M70 92 H930 Q965 92 965 125 V275 Q965 308 930 308 H215 Q175 308 145 290 Q120 275 88 275 H70 Q35 275 35 240 V130 Q35 92 70 92"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeDasharray="2 26"
                  strokeLinecap="round"
                  animate={{ strokeDashoffset: [0, -112] }}
                  transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
                  className="text-primary dark:text-apn-cyan"
                />
              </svg>
            </div>

            <div className="relative z-10 grid grid-cols-7 gap-x-2 gap-y-12 xl:gap-x-4">
              {desktopStages.map(({ item, col, row }) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.id}
                    style={{ gridColumnStart: col, gridRowStart: row }}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.35, delay: (Number(item.id) % 7) * 0.035 }}
                    className="min-w-0"
                  >
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          aria-label={`Stage ${item.id}: ${item.title}. Open details.`}
                          style={{ borderRadius: '6px' }}
                          className="group relative flex min-h-[178px] w-full flex-col items-center rounded-lg border border-border bg-card px-2.5 pb-3 pt-4 text-center shadow-sm transition-colors hover:border-primary/50 hover:bg-primary/[0.025] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:border-white/10 dark:bg-[#08192b] dark:hover:border-apn-cyan/50 dark:hover:bg-apn-cyan/[0.04] xl:min-h-[188px] xl:px-3"
                        >
                          <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-md bg-primary px-2.5 py-1 text-[9px] font-black leading-none text-primary-foreground shadow-sm dark:bg-apn-cyan dark:text-slate-950">
                            {item.id}
                          </span>
                          <span className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-full border border-primary/15 bg-primary/5 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground dark:border-apn-cyan/20 dark:bg-apn-cyan/10 dark:text-apn-cyan dark:group-hover:bg-apn-cyan dark:group-hover:text-slate-950">
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="mb-1.5 min-h-7 text-[9px] font-black uppercase leading-tight tracking-wide text-foreground dark:text-white xl:text-[10px]">
                            {item.title}
                          </span>
                          <span className="line-clamp-3 text-[9px] leading-relaxed text-muted-foreground xl:text-[10px]">
                            {item.definition}
                          </span>
                        </button>
                      </TooltipTrigger>
                      <TooltipPortal>
                        <TooltipContent side="top" sideOffset={8} style={{ borderRadius: '6px' }} className="!rounded-md z-[250] w-[min(20rem,calc(100vw-2rem))] border border-primary/20 bg-popover p-4 text-popover-foreground shadow-xl">
                          <div className="space-y-3">
                            <div className="flex items-center gap-2 border-b border-border/60 pb-2">
                              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 text-primary"><Icon className="h-4 w-4" /></span>
                              <span className="text-[10px] font-black uppercase tracking-wider text-primary">Stage {item.id}: {item.title}</span>
                            </div>
                            <div>
                              <p className="mb-1 text-[9px] font-black uppercase tracking-wider text-muted-foreground">Stage details</p>
                              <p className="text-xs leading-relaxed">{item.definition}</p>
                            </div>
                            <div style={{ borderRadius: '6px' }} className="!rounded-md border border-primary/10 bg-primary/5 p-3 dark:bg-apn-cyan/5">
                              <p className="mb-1 text-[9px] font-black uppercase tracking-wider text-primary dark:text-apn-cyan">How APN helps</p>
                              <p className="text-xs leading-relaxed">{item.apnAction}</p>
                            </div>
                          </div>
                        </TooltipContent>
                      </TooltipPortal>
                    </Tooltip>
                  </motion.div>
                );
              })}
            </div>
          </div>

          <div className="relative mx-auto max-w-3xl lg:hidden">
            <div className="pointer-events-none absolute bottom-5 left-[18px] top-5 w-px overflow-hidden bg-primary/20 dark:bg-apn-cyan/25" aria-hidden="true">
              <motion.div
                className="h-1/3 w-full bg-gradient-to-b from-transparent via-primary to-transparent dark:via-apn-cyan"
                animate={{ y: ['-100%', '300%'] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'linear' }}
              />
            </div>

            <ol className="relative space-y-2.5 sm:space-y-3">
              {WORKFLOW_STAGES.map((item, index) => {
                const Icon = item.icon;
                return (
                  <motion.li
                    key={item.id}
                    initial={{ opacity: 0, x: -8 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.3, delay: Math.min(index * 0.025, 0.25) }}
                    className="relative"
                  >
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          aria-label={`Stage ${item.id}: ${item.title}. Open details.`}
                          style={{ borderRadius: '6px' }}
                          className="group flex min-h-[68px] w-full items-center gap-3 rounded-lg border border-border bg-card px-3 py-2.5 text-left shadow-sm transition-colors hover:border-primary/40 hover:bg-primary/[0.025] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:border-white/10 dark:bg-[#08192b] dark:hover:border-apn-cyan/40 dark:hover:bg-apn-cyan/[0.04] sm:min-h-[74px] sm:gap-4 sm:px-4"
                        >
                          <span className="z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-primary/15 bg-background text-[10px] font-black text-primary shadow-sm dark:border-apn-cyan/25 dark:bg-[#08192b] dark:text-apn-cyan sm:h-10 sm:w-10">
                            {item.id}
                          </span>
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/5 text-primary dark:bg-apn-cyan/10 dark:text-apn-cyan sm:h-9 sm:w-9">
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[11px] font-black uppercase leading-tight tracking-wide text-foreground dark:text-white sm:text-xs">{item.title}</span>
                            <span className="mt-1 line-clamp-2 block text-[10px] leading-snug text-muted-foreground sm:text-[11px]">{item.definition}</span>
                          </span>
                          <Info className="h-4 w-4 shrink-0 text-primary/50 dark:text-apn-cyan/60" />
                        </button>
                      </TooltipTrigger>
                      <TooltipPortal>
                        <TooltipContent side="top" sideOffset={8} style={{ borderRadius: '6px' }} className="!rounded-md z-[250] w-[min(20rem,calc(100vw-2rem))] border border-primary/20 bg-popover p-4 text-popover-foreground shadow-xl">
                          <div className="space-y-3">
                            <div className="flex items-center gap-2 border-b border-border/60 pb-2">
                              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 text-primary"><Icon className="h-4 w-4" /></span>
                              <span className="text-[10px] font-black uppercase tracking-wider text-primary">Stage {item.id}: {item.title}</span>
                            </div>
                            <p className="text-xs leading-relaxed">{item.definition}</p>
                            <div style={{ borderRadius: '6px' }} className="!rounded-md border border-primary/10 bg-primary/5 p-3 dark:bg-apn-cyan/5">
                              <p className="mb-1 text-[9px] font-black uppercase tracking-wider text-primary dark:text-apn-cyan">How APN helps</p>
                              <p className="text-xs leading-relaxed">{item.apnAction}</p>
                            </div>
                          </div>
                        </TooltipContent>
                      </TooltipPortal>
                    </Tooltip>
                  </motion.li>
                );
              })}
            </ol>
          </div>
        </TooltipProvider>

        <div className="mt-6 flex items-center justify-center gap-2 text-[9px] font-bold uppercase tracking-[0.16em] text-muted-foreground sm:mt-8 sm:text-[10px]">
          <ShieldCheck className="h-3.5 w-3.5 text-primary dark:text-apn-cyan" />
          <span>Book Now</span>
          <ArrowRight className="h-3.5 w-3.5 text-primary dark:text-apn-cyan" />
        </div>
      </div>

      <style jsx global>{`
        @media (prefers-reduced-motion: reduce) {
          #onboarding-mesh *,
          #onboarding-mesh *::before,
          #onboarding-mesh *::after {
            scroll-behavior: auto !important;
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </section>
  );
}