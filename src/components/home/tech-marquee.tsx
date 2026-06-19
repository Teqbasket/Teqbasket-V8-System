"use client";

import { useFirestore, useDoc } from "@/firebase";
import { doc } from "firebase/firestore";
import { useMemo } from "react";
import { Globe } from "lucide-react";

const ROW_1 = ["AWS", "Cloudflare", "Namecheap", "Google", "GitHub", "GitLab", "React", "Next.js"];
const ROW_2 = ["Tailwind CSS", "WordPress", "Figma", "Vercel", "OpenAI", "Zapier", "Instagram", "TikTok"];
const ROW_3 = ["YouTube", "WhatsApp", "Analytics", "Shopify", "Notion", "Mailchimp", "AI Tools", "V8 Mesh"];

export function TechMarquee() {
  const db = useFirestore();
  const settingsRef = useMemo(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const displayTitle = settings?.partnersTitle || "Recognized by";
  const displayAccent = settings?.partnersAccent || "the Best";
  const displaySubtitle = settings?.partnersSubtitle || "We are integrated with the world's most powerful technical ecosystems.";

  return (
    <section className="py-12 md:py-20 border-y border-border bg-secondary/5 overflow-hidden relative">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 mb-10 md:mb-16 text-center relative z-10">
        <div className="flex items-center justify-center gap-2 text-accent mb-4">
           <Globe className="w-4 h-4 animate-spin" style={{ animationDuration: '10s' }} />
           <span className="font-bold uppercase tracking-[0.4em] text-[8px]">Global Ecosystem</span>
        </div>
        <h2 className="text-2xl md:text-5xl lg:text-6xl font-editorial tracking-tighter uppercase mb-4 leading-none">
          {displayTitle} <span className="text-primary">{displayAccent}</span>
        </h2>
        <p className="text-muted-foreground text-xs md:text-lg max-w-xl mx-auto font-light leading-relaxed">
          {displaySubtitle}
        </p>
      </div>

      <div className="flex flex-col gap-4 md:gap-8 relative z-10">
        <div className="flex mask-fade-edges overflow-hidden group">
          <div className="flex gap-4 md:gap-8 animate-marquee whitespace-nowrap">
            {[...ROW_1, ...ROW_1].map((tech, i) => (
              <div key={i} className="px-8 md:px-14 py-3 md:py-6 rounded-xl md:rounded-[2rem] border border-border bg-secondary/20 text-xl md:text-4xl font-editorial tracking-widest uppercase hover:border-primary transition-all flex items-center gap-4 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-primary/40" />
                {tech}
              </div>
            ))}
          </div>
        </div>
        <div className="flex mask-fade-edges overflow-hidden group">
          <div className="flex gap-4 md:gap-8 animate-marquee-reverse whitespace-nowrap">
            {[...ROW_2, ...ROW_2].map((tech, i) => (
              <div key={i} className="px-8 md:px-14 py-3 md:py-6 rounded-xl md:rounded-[2rem] border border-border bg-secondary/20 text-xl md:text-4xl font-editorial tracking-widest uppercase hover:border-accent transition-all flex items-center gap-4 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-accent/40" />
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
          animation: marquee 30s linear infinite;
        }
        .animate-marquee-reverse {
          animation: marquee-reverse 25s linear infinite;
        }
      `}</style>
    </section>
  );
}
