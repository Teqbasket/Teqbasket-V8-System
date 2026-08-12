'use client';

import React, { useState, useMemo } from 'react';
import Image from 'next/image';
import { 
  FileText, 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  Layout, 
  Layers, 
  Zap, 
  Monitor, 
  CheckCircle2, 
  Loader2, 
  Globe, 
  Briefcase, 
  CreditCard, 
  EyeOff, 
  ShieldCheck,
  Code,
  Smartphone,
  PieChart,
  Shield,
  FileCode,
  Globe2,
  Lock,
  ArrowRight,
  History,
  MoreVertical,
  ExternalLink,
  ChevronRight,
  X
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useToast } from '@/hooks/use-toast';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { stabilizeManagedNode, publishManagedNode, purgeManagedNode } from '@/app/actions/cms-management';
import { useUser } from '@/hooks/use-user';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import type { ManagedContentNode, ManagedCategory, ManagedStatus } from '@/types/domain';

const CMS_CATEGORIES: { id: ManagedCategory; label: string; icon: any; desc: string }[] = [
  { id: 'SERVICE', label: 'Services', icon: Zap, desc: 'Clinical service offerings and technical modules.' },
  { id: 'INDUSTRY', label: 'Industries', icon: Briefcase, desc: 'Market sector architectures and solutions.' },
  { id: 'BLOG', label: 'Corporate Insights', icon: FileText, desc: 'Technical articles and leadership perspective.' },
  { id: 'LEGAL', label: 'Legal Mesh', icon: Shield, desc: 'Privacy, Terms, and Regulatory dispatches.' },
  { id: 'PAYMENT', label: 'Capital Tiers', icon: CreditCard, desc: 'Dynamic pricing and checkout architectures.' },
  { id: 'CUSTOM', label: 'Landing Nodes', icon: Layout, desc: 'Bespoke marketing and discovery pages.' },
  { id: 'PORTFOLIO', label: 'Production Showcase', icon: Monitor, desc: 'Forensic project stabilization records.' }
];

export default function CMSArchitect() {
  const [activeTab, setActiveTab] = useState<ManagedCategory>('SERVICE');
  const { toast } = useToast();
  const { user } = useUser();
  const { hasPermission } = usePermissions();
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Node Architect Dialog State
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedNode, setSelectedNode] = useState<ManagedContentNode | null>(null);
  const [form, setForm] = useState({
    title: '',
    slug: '',
    description: '',
    category: 'SERVICE' as ManagedCategory,
    status: 'draft' as ManagedStatus,
    displayOrder: 0,
    icon: 'Zap',
    image: '',
    seo: { title: '', description: '', keywords: '' },
    body: { html: '', css: '', jsConfig: '' }
  });

  // Unified Registry Query
  const { data: allNodes, loading } = useQueryMesh<ManagedContentNode>('managed_content');

  const filteredNodes = useMemo(() => {
    return allNodes.filter(n => 
      n.category === activeTab && 
      (n.title.toLowerCase().includes(searchQuery.toLowerCase()) || n.slug.toLowerCase().includes(searchQuery.toLowerCase()))
    ).sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }, [allNodes, activeTab, searchQuery]);

  const handleOpenDialog = (node: ManagedContentNode | null = null) => {
    if (node) {
      setSelectedNode(node);
      setForm({
        title: node.title,
        slug: node.slug,
        description: node.description,
        category: node.category,
        status: node.status,
        displayOrder: node.displayOrder || 0,
        icon: node.icon || 'Zap',
        image: node.image || '',
        seo: node.seo || { title: '', description: '', keywords: [] },
        body: node.body || { html: '', css: '' }
      } as any);
    } else {
      setSelectedNode(null);
      setForm({
        title: '', slug: '', description: '', category: activeTab, status: 'draft',
        displayOrder: filteredNodes.length, icon: 'Zap', image: '',
        seo: { title: '', description: '', keywords: '' },
        body: { html: '', css: '' }
      } as any);
    }
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!user) return;
    setIsProcessing('save');
    try {
      const payload = {
        ...form,
        id: selectedNode?.id,
        seo: {
          ...form.seo,
          keywords: typeof form.seo.keywords === 'string' 
            ? (form.seo.keywords as string).split(',').map(k => k.trim()).filter(Boolean)
            : form.seo.keywords
        }
      };
      const result = await stabilizeManagedNode(payload as any);
      if (result.success) {
        toast({ title: "Node Synchronized", description: "Blueprints updated in global registry." });
        setIsDialogOpen(false);
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handlePublish = async (id: string, isPublic: boolean) => {
    setIsProcessing(id);
    const result = await publishManagedNode(id, isPublic);
    if (result.success) {
      toast({ title: isPublic ? "Live Propagation" : "Node Retracted" });
    }
    setIsProcessing(null);
  };

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            CMS Architect
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Orchestrate high-fidelity corporate narratives and dynamic system endpoints.
          </p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="h-14 px-8 rounded-2xl gap-3 shadow-2xl">
          <Plus className="w-5 h-5" /> Initialize Node
        </Button>
      </div>

      <Tabs defaultValue="SERVICE" value={activeTab} onValueChange={(v) => setActiveTab(v as ManagedCategory)} className="space-y-8">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem] border border-border/50 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto custom-scrollbar">
            {CMS_CATEGORIES.map(cat => (
              <TabsTrigger 
                key={cat.id} 
                value={cat.id} 
                className="px-6 py-3 rounded-[1.5rem] data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-xl font-bold transition-all gap-2"
              >
                <cat.icon className="w-4 h-4" /> {cat.label}
              </TabsTrigger>
            ))}
          </TabsList>
          
          <div className="relative w-full lg:max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder={`Query ${activeTab.toLowerCase()} nodes...`} 
              className="pl-12 h-12"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {CMS_CATEGORIES.map(cat => (
          <TabsContent key={cat.id} value={cat.id} className="animate-fade-in-up space-y-8">
             <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/10 flex items-center justify-between">
                <div className="flex items-center gap-6">
                   <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
                      <cat.icon className="w-6 h-6 text-primary" />
                   </div>
                   <div>
                      <p className="font-black text-xs uppercase tracking-[0.2em] text-primary">{cat.label} Registry</p>
                      <p className="text-sm text-muted-foreground font-medium">{cat.desc}</p>
                   </div>
                </div>
                <Badge variant="outline" className="px-4 py-1.5 font-black uppercase text-[10px] tracking-widest">{filteredNodes.length} Total Nodes</Badge>
             </div>

             {loading ? (
               <div className="flex justify-center p-24"><Loader2 className="w-12 h-12 animate-spin text-primary" /></div>
             ) : filteredNodes.length === 0 ? (
               <EmptyState icon={cat.icon} title="Registry Quiescent" description={`No ${cat.label.toLowerCase()} nodes synchronized for current parameters.`} />
             ) : (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {filteredNodes.map((node) => (
                    <Card key={node.id} className="border-none glass-card overflow-hidden group hover:scale-[1.02] transition-all duration-500">
                       <div className="h-40 bg-secondary/20 relative overflow-hidden">
                          {node.image ? (
                            <Image src={node.image} fill className="object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700" alt="" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center opacity-20">
                               <FileCode className="w-16 h-16" />
                            </div>
                          )}
                          <div className="absolute top-4 right-4 z-10">
                             <StatusIndicator status={node.status === 'published' ? 'success' : 'pending'} label={node.status} />
                          </div>
                       </div>
                       <CardContent className="p-8">
                          <div className="space-y-1 mb-6">
                             <h3 className="text-2xl font-black tracking-tight truncate group-hover:text-primary transition-colors">{node.title}</h3>
                             <p className="text-[10px] font-bold font-mono text-muted-foreground uppercase tracking-widest">/{node.slug}</p>
                          </div>
                          <p className="text-xs text-muted-foreground font-medium line-clamp-2 mb-8 leading-relaxed">
                             {node.description}
                          </p>
                          <div className="flex items-center justify-between pt-6 border-t border-border/10">
                             <div className="flex gap-2">
                                <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(node)} className="rounded-xl h-10 w-10 text-primary">
                                   <Edit3 className="w-4 h-4" />
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => handlePublish(node.id, node.status !== 'published')} disabled={isProcessing === node.id} className="rounded-xl h-10 w-10">
                                   {isProcessing === node.id ? <Loader2 className="w-4 h-4 animate-spin" /> : node.status === 'published' ? <EyeOff className="w-4 h-4" /> : <Globe2 className="w-4 h-4" />}
                                </Button>
                             </div>
                             <Link href={`/dashboard/cms/${node.id}/editor`} className="text-[9px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2 hover:text-primary transition-all">
                                Open Editor <ChevronRight className="w-3 h-3" />
                             </Link>
                          </div>
                       </CardContent>
                    </Card>
                  ))}
               </div>
             )}
          </TabsContent>
        ))}
      </Tabs>

      {/* Node Architect Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <DialogTitle className="text-3xl font-black tracking-tight">{selectedNode ? 'Edit Content Node' : 'Initialize Content Node'}</DialogTitle>
             <DialogDescription className="text-lg font-medium">Orchestrate a high-fidelity dynamic entity for the APN digital mesh.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-10 max-h-[65vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                   <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Identity Parameters</h4>
                   <div className="space-y-4">
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest ml-1">Entity Title</Label>
                         <Input 
                          value={form.title} 
                          onChange={e => {
                            const title = e.target.value;
                            const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                            setForm({...form, title, slug});
                          }} 
                          className="h-12 text-lg font-bold"
                         />
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest ml-1">Slug URL</Label>
                         <Input value={form.slug} onChange={e => setForm({...form, slug: e.target.value})} className="h-10 font-mono text-xs" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest ml-1">Status</Label>
                            <Select value={form.status} onValueChange={(v: any) => setForm({...form, status: v})}>
                               <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                               <SelectContent className="rounded-xl">
                                  <SelectItem value="draft">DRAFT NODE</SelectItem>
                                  <SelectItem value="published">LIVE MESH</SelectItem>
                                  <SelectItem value="archived">COLD STORAGE</SelectItem>
                               </SelectContent>
                            </Select>
                         </div>
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest ml-1">Priority Order</Label>
                            <Input type="number" value={form.displayOrder} onChange={e => setForm({...form, displayOrder: parseInt(e.target.value)})} />
                         </div>
                      </div>
                   </div>
                </div>

                <div className="space-y-6">
                   <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Visual Discovery</h4>
                   <div className="space-y-4">
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest ml-1">Cover Asset URL</Label>
                         <Input placeholder="https://..." value={form.image} onChange={e => setForm({...form, image: e.target.value})} />
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest ml-1">Visual Icon (Lucide)</Label>
                         <Input placeholder="Zap, Shield, Layers..." value={form.icon} onChange={e => setForm({...form, icon: e.target.value})} />
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest ml-1">Registry Category</Label>
                         <Select value={form.category} onValueChange={(v: any) => setForm({...form, category: v})}>
                            <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent className="rounded-xl">
                               {CMS_CATEGORIES.map(c => <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>)}
                            </SelectContent>
                         </Select>
                      </div>
                   </div>
                </div>
             </div>

             <div className="space-y-4 pt-6 border-t border-border/20">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Mission Narrative (Description)</Label>
                <Textarea 
                  placeholder="Describe the clinical objectives of this content node..." 
                  className="min-h-[100px] rounded-3xl"
                  value={form.description}
                  onChange={e => setForm({...form, description: e.target.value})}
                />
             </div>

             <div className="space-y-6 pt-6 border-t border-border/20">
                <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                   <SearchCode className="w-4 h-4" /> Discovery Intelligence (SEO)
                </h4>
                <div className="space-y-6 bg-secondary/5 p-8 rounded-[2rem] border border-border/50">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">SEO Title Override</Label>
                      <Input placeholder="Browser Tab Title" value={form.seo.title} onChange={e => setForm({...form, seo: {...form.seo, title: e.target.value}})} />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Meta Meta Narrative</Label>
                      <Textarea placeholder="Discovery summary..." value={form.seo.description} onChange={e => setForm({...form, seo: {...form.seo, description: e.target.value}})} />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Discovery Keywords (Comma Separated)</Label>
                      <Input placeholder="saas, enterprise, high-fidelity" value={form.seo.keywords} onChange={e => setForm({...form, seo: {...form.seo, keywords: e.target.value}})} />
                   </div>
                </div>
             </div>

             <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 flex gap-6">
                <ShieldCheck className="w-8 h-8 text-primary shrink-0" />
                <div className="space-y-2">
                   <p className="text-xs font-black uppercase tracking-widest text-primary">Trusted Propagation Protocol</p>
                   <p className="text-[10px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider">
                      Upon stabilization, this node will be available for clinical code-injection (HTML/CSS) via the Advanced Architect Editor. Restricted to Level 4 Identity Nodes.
                   </p>
                </div>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== null}>Abort</Button>
             <Button onClick={handleSave} disabled={isProcessing !== null || !form.title} className="px-12 shadow-2xl h-14 rounded-2xl font-black uppercase tracking-widest text-xs">
                {isProcessing === 'save' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ShieldCheck className="w-4 h-4 mr-2" />}
                Stabilize Node
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { EmptyState } from '@/components/shared/empty-state';
import Link from 'next/link';
import { where } from 'firebase/firestore';
