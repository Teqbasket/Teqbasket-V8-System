'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Linkedin, 
  Twitter, 
  Github, 
  Mail,
  Loader2,
  ArrowRight
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where } from 'firebase/firestore';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';

export default function PublicTeamPage() {
  const { data: team, loading } = useQueryMesh<any>(
    'staff_members',
    [
      where('isPublic', '==', true),
      where('status', '==', 'active')
    ]
  );

  const categories = [
    { id: 'leadership', label: 'Leadership' },
    { id: 'core-team', label: 'Core Team' },
    { id: 'advisory', label: 'Advisory' }
  ];

  return (
    <PublicLayoutShell>
      <main className="pt-48 pb-32 px-6 max-w-7xl mx-auto space-y-32">
        <section className="text-center space-y-10 animate-fade-in-up">
          <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-6 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-primary">
            The Neural Collective
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-gradient leading-[0.85]">
            High-Fidelity Talent.
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto font-medium leading-relaxed">
            The elite orchestrators defining the future of global operational intelligence and planetary-scale production.
          </p>
        </section>

        {loading ? (
          <div className="flex items-center justify-center py-32">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
          </div>
        ) : (
          <div className="space-y-40">
            {categories.map((cat) => {
              const members = team
                .filter(m => m.category === cat.id)
                .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

              if (members.length === 0) return null;

              return (
                <section key={cat.id} className="space-y-20">
                  <div className="flex items-center gap-10">
                    <h2 className="text-3xl font-black tracking-tight uppercase tracking-[0.3em] opacity-40">{cat.label}</h2>
                    <div className="h-[1px] flex-1 bg-border/40" />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-16">
                    {members.map((member) => (
                      <div key={member.id} className="group relative space-y-8 animate-fade-in-up">
                        <div className="relative aspect-square rounded-[3.5rem] overflow-hidden border border-border/40 bg-secondary/20 transition-all duration-700 group-hover:shadow-2xl group-hover:shadow-primary/30 group-hover:-translate-y-2">
                          <Avatar className="w-full h-full rounded-none">
                            <AvatarImage 
                              src={member.photoURL || `https://picsum.photos/seed/${member.id}/800/800`} 
                              className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700" 
                            />
                            <AvatarFallback className="text-4xl font-black bg-primary/5 text-primary">
                              {member.name?.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          
                          <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-10">
                            <div className="flex gap-4">
                              {['linkedin', 'twitter', 'github'].map(social => (
                                member.socialLinks?.[social] && (
                                  <Link 
                                    key={social} 
                                    href={member.socialLinks[social]} 
                                    target="_blank" 
                                    className="p-3 bg-white/20 backdrop-blur-3xl rounded-2xl hover:bg-white hover:text-primary transition-all shadow-xl"
                                  >
                                    {social === 'linkedin' && <Linkedin className="w-5 h-5" />}
                                    {social === 'twitter' && <Twitter className="w-5 h-5" />}
                                    {social === 'github' && <Github className="w-5 h-5" />}
                                  </Link>
                                )
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4 px-2">
                          <div className="space-y-1.5">
                            <h3 className="text-3xl font-black tracking-tight group-hover:text-primary transition-colors">{member.name}</h3>
                            <p className="text-xs font-black uppercase tracking-[0.3em] text-primary/80">{member.designation}</p>
                          </div>
                          <p className="text-base text-muted-foreground font-medium leading-relaxed line-clamp-4">
                            {member.bio || "This identity node is currently synchronizing professional narrative with the global mesh."}
                          </p>
                          <Link 
                            href={`mailto:${member.email}`} 
                            className="inline-flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-all group/mail"
                          >
                            <Mail className="w-4 h-4" /> 
                            Initialize Protocol
                            <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </main>
    </PublicLayoutShell>
  );
}