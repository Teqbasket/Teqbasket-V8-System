'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Linkedin, 
  Twitter, 
  Github, 
  Facebook,
  Instagram,
  Mail,
  Loader2,
  ArrowRight,
  Phone
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where } from 'firebase/firestore';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import type { SocialMesh } from '@/types/domain';

const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.353-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.131.574-.072 1.758-.718 2.006-1.412.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-2.578l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.446 4.432-9.877 9.888-9.877 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.877-9.885 9.877m8.415-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.187-1.622c1.736.946 3.7 1.445 5.703 1.446h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

const SOCIAL_ICONS: Record<string, any> = {
  linkedin: Linkedin,
  github: Github,
  facebook: Facebook,
  instagram: Instagram,
  whatsapp: WhatsAppIcon,
  twitter: Twitter
};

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

  const renderSocialMesh = (mesh: SocialMesh = {}) => {
    return Object.entries(mesh)
      .filter(([_, link]) => link.isVisible && link.url)
      .map(([key, link]) => {
        const Icon = SOCIAL_ICONS[key];
        if (!Icon) return null;
        return (
          <Link 
            key={key} 
            href={link.url} 
            target="_blank" 
            className="p-3 bg-white/20 backdrop-blur-3xl rounded-2xl hover:bg-white hover:text-primary transition-all shadow-xl"
          >
            <Icon className="w-5 h-5" />
          </Link>
        );
      });
  };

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
                              src={member.photoURL} 
                              className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700" 
                            />
                            <AvatarFallback className="text-4xl font-black bg-primary/5 text-primary">
                              {member.name?.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          
                          <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-10">
                            <div className="flex gap-4">
                              {renderSocialMesh(member.socialMesh)}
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
