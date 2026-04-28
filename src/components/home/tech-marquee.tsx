"use client";

const TECH_STACK_1 = ["React", "Next.js", "Genkit", "Tailwind", "Firebase", "TypeScript", "Node.js", "Python"];
const TECH_STACK_2 = ["Gemini", "Stripe", "Docker", "AWS", "Vercel", "Zod", "Shadcn", "PostgreSQL"];

export function TechMarquee() {
  return (
    <section className="py-20 border-y border-white/5 bg-secondary/5 overflow-hidden">
      <div className="flex flex-col gap-8">
        {/* Row 1 - Right to Left */}
        <div className="flex mask-fade-edges overflow-hidden group">
          <div className="flex gap-8 animate-marquee whitespace-nowrap">
            {[...TECH_STACK_1, ...TECH_STACK_1].map((tech, i) => (
              <div key={i} className="px-12 py-4 rounded-xl border border-white/5 bg-white/5 backdrop-blur-sm text-2xl font-editorial tracking-widest uppercase hover:border-primary transition-colors cursor-default">
                {tech}
              </div>
            ))}
          </div>
        </div>

        {/* Row 2 - Left to Right */}
        <div className="flex mask-fade-edges overflow-hidden group">
          <div className="flex gap-8 animate-marquee-reverse whitespace-nowrap">
            {[...TECH_STACK_2, ...TECH_STACK_2].map((tech, i) => (
              <div key={i} className="px-12 py-4 rounded-xl border border-white/5 bg-white/5 backdrop-blur-sm text-2xl font-editorial tracking-widest uppercase hover:border-accent transition-colors cursor-default">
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
          animation: marquee-reverse 30s linear infinite;
        }
      `}</style>
    </section>
  );
}
