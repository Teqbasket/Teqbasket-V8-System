
'use client';

import React, { useState } from 'react';
import { 
  Share2, 
  Copy, 
  Download, 
  CheckCircle2, 
  X, 
  ExternalLink,
  ShieldCheck,
  FileText,
  Info,
  ImageIcon,
  Globe,
  Zap,
  Clock,
  User,
  FileSearch
} from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { normalizeStorageUrl } from '@/lib/media-utils';

/**
 * APN Blog Share Hub - STABILIZED v1.4
 * 
 * Orchestrates article discovery sharing with native API support.
 * Hardened for robust binary propagation and URL consistency.
 * FIXED: Corrected invalid FileCheck reference to ShieldCheck.
 */

interface BlogShareHubProps {
  data: {
    title: string;
    description: string;
    image: string;
    slug: string;
    keywords?: string[];
    displayId?: string;
    dateLabel?: string;
  };
}

export function BlogShareHub({ data }: BlogShareHubProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isCopying, setIsCopying] = useState(false);
  const { toast } = useToast();

  const shareUrl = `https://www.apnwebworks.ca/blog/${data.slug}`;
  const displayImage = normalizeStorageUrl(data.image);

  const shareData = {
    title: data.title,
    text: data.description,
    url: shareUrl,
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share(shareData);
        toast({ title: "Article Shared", description: "Successfully propagated via native mesh." });
      } catch (e: any) {
        if (e.name !== 'AbortError') {
          toast({ variant: "destructive", title: "Share Refused", description: e.message });
        }
      }
    } else {
      handleCopyLink();
    }
  };

  const handleCopyLink = async () => {
    setIsCopying(true);
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast({ title: "Link Copied", description: "Registry endpoint saved to clipboard." });
    } finally {
      setTimeout(() => setIsCopying(false), 1500);
    }
  };

  const handleCopyText = async () => {
    const text = `
ARTICLE: ${data.title}
SUMMARY: ${data.description}
URL: ${shareUrl}
    `.trim();

    try {
      await navigator.clipboard.writeText(text);
      toast({ title: "Narrative Copied", description: "Article summary saved to clipboard." });
    } catch (e) {
      toast({ variant: "destructive", title: "Copy Failed" });
    }
  };

  const handleDownloadImage = async () => {
    if (!displayImage) return;
    try {
      const response = await fetch(displayImage);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${data.slug}-feature.webp`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast({ title: "Visual Node Downloaded" });
    } catch (e) {
      toast({ variant: "destructive", title: "Download Blocked", description: "Could not resolve binary node." });
    }
  };

  return (
    <>
      <Button 
        onClick={() => setIsOpen(true)}
        variant="ghost" 
        className="h-10 px-4 rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest text-white/60 hover:text-white hover:bg-white/10 transition-all border border-white/10"
      >
        <Share2 className="w-3.5 h-3.5" /> Share Article
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[3rem] p-0 overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)]">
          <header className="p-8 md:p-10 border-b border-border/30 bg-secondary/5 flex justify-between items-center">
             <div className="space-y-1">
                <div className="flex items-center gap-3">
                   <ShieldCheck className="w-4 h-4 text-primary" />
                   <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Technical Article Share</span>
                </div>
                <DialogTitle className="text-2xl font-black uppercase tracking-tight">Share Intelligence</DialogTitle>
             </div>
             <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="rounded-xl h-10 w-10">
                <X className="w-6 h-6" />
             </Button>
          </header>

          <div className="p-8 md:p-10 space-y-10 max-h-[70vh] overflow-y-auto custom-scrollbar">
             {/* Visual Mesh Preview */}
             <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
                <div className="relative aspect-video md:aspect-square w-full rounded-2xl overflow-hidden border border-border/50 bg-secondary/10 shadow-inner group">
                   {displayImage ? (
                     <Image 
                      src={displayImage} 
                      alt="" 
                      fill 
                      className="object-cover" 
                      unoptimized
                     />
                   ) : (
                     <div className="w-full h-full flex items-center justify-center opacity-10">
                        <ImageIcon className="w-12 h-12" />
                     </div>
                   )}
                </div>

                <div className="md:col-span-2 space-y-6">
                   <div className="space-y-2">
                      <h4 className="text-xl font-black uppercase tracking-tight leading-tight">{data.title}</h4>
                      <p className="text-xs font-medium text-muted-foreground leading-relaxed line-clamp-3">
                         {data.description}
                      </p>
                   </div>

                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                         <p className="text-[9px] font-black uppercase text-primary/60 tracking-widest">Published</p>
                         <div className="flex items-center gap-2 text-xs font-bold">
                            <Clock className="w-3 h-3" /> {data.dateLabel || 'Recently'}
                         </div>
                      </div>
                      <div className="space-y-1">
                         <p className="text-[9px] font-black uppercase text-primary/60 tracking-widest">Registry ID</p>
                         <p className="text-xs font-mono font-bold uppercase">{data.displayId || 'BLOG-ITEM'}</p>
                      </div>
                   </div>
                </div>
             </div>

             {/* Dynamic Keywords Mesh */}
             {data.keywords && data.keywords.length > 0 && (
                <div className="space-y-4 pt-6 border-t border-border/10">
                   <h4 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                      <Zap className="w-3.5 h-3.5" /> Technical Tags
                   </h4>
                   <div className="flex flex-wrap gap-2">
                      {data.keywords.map(kw => (
                        <Badge key={kw} variant="outline" className="px-3 py-1 rounded-xl text-[8px] border-primary/10 bg-primary/5 uppercase font-black">
                           {kw}
                        </Badge>
                      ))}
                   </div>
                </div>
             )}

             {/* Endpoint Registry */}
             <div className="space-y-4 pt-6 border-t border-border/10">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                   <Globe className="w-3.5 h-3.5" /> Canonical URL
                </h4>
                <div className="p-4 bg-secondary/5 rounded-2xl border border-border/50 flex items-center justify-between gap-4 group">
                   <p className="text-[10px] font-mono font-bold truncate text-muted-foreground">{shareUrl}</p>
                   <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={handleCopyLink}
                    className="h-8 px-3 rounded-lg gap-2 text-[9px] font-black uppercase"
                   >
                      {isCopying ? <CheckCircle2 className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                      {isCopying ? 'Copied' : 'Copy'}
                   </Button>
                </div>
             </div>

             <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 flex gap-4">
                <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <p className="text-[10px] font-bold text-muted-foreground leading-relaxed uppercase tracking-widest">
                  Intelligence sharing initializes a public handshake for the selected node. All dispatches are forensicially tracked via canonical endpoints.
                </p>
             </div>

             <div className="text-center opacity-30 select-none">
                <div className="flex items-center justify-center gap-6">
                  <div className="h-[1px] w-20 bg-border" />
                  <ShieldCheck className="w-4 h-4" />
                  <div className="h-[1px] w-20 bg-border" />
                </div>
                <p className="text-[8px] font-black uppercase tracking-[0.5em] mt-4">
                  APN-AGR-INST-VERIFIED • {data.displayId} • PAGE MESH 01
                </p>
             </div>
          </div>

          <DialogFooter className="p-8 border-t border-border/30 bg-secondary/5 gap-3">
             <Button 
              variant="outline" 
              onClick={handleDownloadImage}
              className="rounded-xl h-12 font-black uppercase text-[10px] tracking-widest flex-1 border-border/50"
             >
                <Download className="w-4 h-4 mr-2" /> Save Image
             </Button>
             <Button 
              variant="outline" 
              onClick={handleCopyText}
              className="rounded-xl h-12 font-black uppercase text-[10px] tracking-widest flex-1 border-border/50"
             >
                <FileText className="w-4 h-4 mr-2" /> Copy Text
             </Button>
             <Button 
              onClick={handleNativeShare}
              className="rounded-xl h-12 font-black uppercase text-[10px] tracking-widest flex-1 shadow-2xl bg-primary text-white"
             >
                <Share2 className="w-4 h-4 mr-2" /> 
                {typeof navigator !== 'undefined' && (navigator as any).share ? 'Native Share' : 'Distribute'}
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
