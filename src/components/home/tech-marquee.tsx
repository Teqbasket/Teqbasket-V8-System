"use client";

import { useFirestore, useDoc } from "@/firebase";
import { doc } from "firebase/firestore";
import { useMemo } from "react";
import { Globe, ShieldCheck } from "lucide-react";

const ROW_1 = ["AWS", "Cloudflare", "Namecheap", "Google", "GitHub", "GitLab", "React", "Next.js"];
const ROW_2 = ["Tailwind CSS", "WordPress", "Figma", "Vercel", "OpenAI", "Zapier", "Instagram", "TikTok"];
const ROW_3 = ["YouTube", "WhatsApp", "Analytics", "Shopify", "Notion", "Mailchimp", "AI Tools", "V8 Mesh"];

export function TechMarquee() {
  const db = useFirestore();
  const settingsRef = useMemo(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const displayTitle = settings?.partnersTitle || "Recognized by";
  const displayAccent = settings?.partnersAccent || "the Best";
  const displaySubtitle = settings?.partnersSubtitle || "We are integrated with the world's most powerful technical ecosystems and infrastructure nodes.";

  return (
    <section className="py-16 md:py-24 lg:py-40 border-y border-white/5 bg-[#050608] overflow-hidden relative">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none opacity-20">
         <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary to-transparent" />
         <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-accent to-transparent" />
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 mb-12 md:mb-20 text-center relative z-10">
        <div className="flex items-center justify-center gap-2 text-accent mb-4 sm:mb-6">
           <Globe className="w-3 h-3 sm:w-4 sm:h-4 animate-spin" style={{ animationDuration: '8s' }} />
           <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-[10px]">Global Ecosystem</span>
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-6xl lg:text-8xl font-editorial tracking-tighter uppercase mb-4 sm:mb-6 leading-none">
          {displayTitle} <span className="text-primary">{displayAccent}</span>
        </h2>
        <p className="text-muted-foreground text-xs sm:text-sm lg:text-lg max-w-xl mx-auto font-light leading-relaxed px-4">
          {displaySubtitle}
        </p>
      </div>

      <div className="flex flex-col gap-4 md:gap-10 relative z-10">
        {/* Row 1 - Right to Left */}
        <div className="flex mask-fade-edges overflow-hidden group">
          <div className="flex gap-4 md:gap-8 animate-marquee whitespace-nowrap">
            {[...ROW_1, ...ROW_1].map((tech, i) => (
              <div key={i} className="px-6 md:px-14 py-3 md:py-6 rounded-xl md:rounded-2xl border border-white/5 bg-secondary/20 backdrop-blur-xl text-lg md:text-3xl font-editorial tracking-widest uppercase hover:border-primary hover:bg-primary/5 transition-all cursor-default flex items-center gap-2 md:gap-3">
                <span className="w-1 md:w-1.5 h-1 md:h-1.5 rounded-full bg-primary/40" />
                {tech}
              </div>
            ))}
          </div>
        </div>

        {/* Row 2 - Left to Right */}
        <div className="flex mask-fade-edges overflow-hidden group">
          <div className="flex gap-4 md:gap-8 animate-marquee-reverse whitespace-nowrap">
            {[...ROW_2, ...ROW_2].map((tech, i) => (
              <div key={i} className="px-6 md:px-14 py-3 md:py-6 rounded-xl md:rounded-2xl border border-white/5 bg-secondary/20 backdrop-blur-xl text-lg md:text-3xl font-editorial tracking-widest uppercase hover:border-accent hover:bg-accent/5 transition-all cursor-default flex items-center gap-2 md:gap-3">
                <span className="w-1 md:w-1.5 h-1 md:h-1.5 rounded-full bg-accent/40" />
                {tech}
              </div>
            ))}
          </div>
        </div>

        {/* Row 3 - Right to Left (Faster) */}
        <div className="flex mask-fade-edges overflow-hidden group">
          <div className="flex gap-4 md:gap-8 animate-marquee-fast whitespace-nowrap">
            {[...ROW_3, ...ROW_3].map((tech, i) => (
              <div key={i} className="px-6 md:px-14 py-3 md:py-6 rounded-xl md:rounded-2xl border border-white/5 bg-secondary/20 backdrop-blur-xl text-lg md:text-3xl font-editorial tracking-widest uppercase hover:border-primary hover:bg-primary/5 transition-all cursor-default flex items-center gap-2 md:gap-3">
                <span className="w-1 md:w-1.5 h-1 md:h-1.5 rounded-full bg-white/20" />
                {tech}
              </div>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes marquee-reverse {
          0% { transform: translateX(-50%); }
          100% { transform: translateX(0); }
        }
        .animate-marquee {
          animation: marquee 40s linear infinite;
        }
        .animate-marquee-reverse {
          animation: marquee-reverse 35s linear infinite;
        }
        .animate-marquee-fast {
          animation: marquee 50s linear infinite;
        }
      `}</style>
    </section>
  );
}