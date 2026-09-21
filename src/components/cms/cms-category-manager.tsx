'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { 
  FileText, 
  Plus, 
  Search, 
  Edit3, 
  Layout, 
  Zap, 
  Loader2, 
  Globe, 
  Briefcase, 
  FileCode, 
  Code, 
  Cpu, 
  Lightbulb, 
  Binary, 
  Link as LinkIcon, 
  Eye, 
  ImageIcon, 
  Sparkles, 
  Save, 
  Rocket, 
  BadgeCheck, 
  X, 
  RefreshCcw, 
  Upload,
  Layers,
  Move,
  Package as PackageIcon,
  ChevronRight,
  SearchCode,
  ShieldAlert,
  ArrowRight,
  Terminal,
  Database,
  Smartphone,
  Trash2,
  ListOrdered,
  CheckCircle2,
  PlusCircle,
  Star,
  DollarSign,
  Share2,
  Banknote,
  Box,
  LayoutTemplate,
  Monitor,
  LayoutDashboard,
  AtSign,
  AlertCircle,
  RotateCcw,
  Tags as TagsIcon,
  GraduationCap,
  Paintbrush,
  ArrowLeft,
  Heart,
  Target,
  Trophy,
  ShieldCheck,
  Play,
  Users,
  Scale,
  TrendingUp,
  Headset,
  Megaphone,
  Palette,
  History,
  Phone,
  Quote,
  ListTodo,
  ExternalLink,
  Info,
  CreditCard,
  Type,
  Bold,
  Italic,
  Underline,
  List as ListIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Heading1,
  Heading2,
  Heading3,
  Undo2,
  Redo2,
  Table as TableIcon,
  MousePointer2,
  ListPlus,
  HelpCircle,
  Check,
  BarChart3,
  Building2,
  Lock,
  BadgeAlert,
  ClipboardList,
  Mail,
  ShoppingCart,
  TriangleAlert,
  Cloud,
  LayoutGrid,
  Stethoscope,
  Home,
  Factory,
  Bed,
  Utensils,
  Truck,
  Landmark,
  Flower2,
  HeartPulse,
  MessageSquare
} from 'lucide-react';
import Editor from 'react-simple-code-editor';
import Prism from 'prismjs';
import { format } from 'date-fns';

// --- PRISM GLOBAL STABILIZATION ---
if (typeof window !== 'undefined') {
  (window as any).Prism = Prism;
}

import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-javascript';
import 'prismjs/themes/prism-tomorrow.css';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectLabel, SelectSeparator, SelectGroup } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { stabilizeManagedNode, purgeManagedNode, saveContentVersion, rollbackNode } from '@/app/actions/cms-management';
import { useToast } from '@/hooks/use-toast';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { cn } from '@/lib/utils';
import { db, storage } from '@/core/firebase/client';
import { collection, addDoc, serverTimestamp, where, orderBy, setDoc, doc } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { optimizeImageToWebP } from '@/lib/image-optimization';
import { HERO_ANIMATIONS } from '@/lib/hero-animations-registry';
import { HeroAnimation } from '@/components/sections/hero-animations';
import type { ManagedContentNode, ManagedCategory, ManagedStatus, HeroAnimationPreset, ToolCategory, BillingAvailability, LicenseType, PricingMode } from '@/types/domain';

const TOOL_CATEGORIES: ToolCategory[] = [
  'Frontend', 'Backend', 'Database', 'Cloud', 'DevOps', 'Payments', 'Design', 'Analytics', 'Communication', 'AI'
];

const REQUIREMENT_ICONS = [
  { id: 'Building2', icon: Building2, label: 'Business' },
  { id: 'FileText', icon: FileText, label: 'Content' },
  { id: 'ImageIcon', icon: ImageIcon, label: 'Images' },
  { id: 'ListTodo', icon: ListTodo, label: 'Features' },
  { id: 'Palette', icon: Palette, label: 'Design' },
  { id: 'Mail', icon: Mail, label: 'Contact' },
  { id: 'Globe', icon: Globe, label: 'Domain' },
  { id: 'ShoppingCart', icon: ShoppingCart, label: 'Commerce' },
  { id: 'Layers', icon: Layers, label: 'References' },
  { id: 'Lock', icon: Lock, label: 'Access' },
  { id: 'BadgeCheck', icon: BadgeCheck, label: 'Verify' },
];

const BLOCK_TYPES = [
  { id: 'HERO', label: 'Hero Section', icon: Rocket, desc: 'Primary landing node with title and CTA.' },
  { id: 'TEXT', label: 'Rich Text Node', icon: FileText, desc: 'Editorial content and narratives.' },
  { id: 'CTA', label: 'Action Bar (CTA)', icon: MousePointer2, desc: 'Secondary conversion points.' },
  { id: 'FEATURES', label: 'Feature Grid', icon: Layers, desc: 'Capability and technical specs mesh.' },
  { id: 'STATS', label: 'Telemetry (Stats)', icon: BarChart3, desc: 'Operational metrics and data points.' },
  { id: 'FAQ', label: 'FAQ Registry', icon: HelpCircle, desc: 'Question and answer stabilization.' },
  { id: 'LOGOS', label: 'Logo Marquee', icon: Globe, desc: 'Partner and technology strip.' },
  { id: 'TESTIMONIALS', label: 'Reputation Mesh', icon: Star, desc: 'Client success narratives.' },
  { id: 'CUSTOM', label: 'Custom Payload', icon: Code, desc: 'Bespoke HTML/CSS orchestration.' },
];

const ONBOARDING_KEYS = [
  { id: 'business_info', label: 'Business Profile' },
  { id: 'branding_assets', label: 'Brand Assets' },
  { id: 'infrastructure', label: 'Site Status (Domain/Host)' },
  { id: 'required_access', label: 'Login Access' },
  { id: 'content', label: 'Site Content' },
  { id: 'requirements', label: 'Project Check' },
  { id: 'technical_specs', label: 'Technical Specs' },
  { id: 'legal_docs', label: 'Legal Handshake' },
];

const BILLING_MODELS: { id: BillingAvailability; label: string }[] = [
  { id: 'monthly', label: 'Monthly' },
  { id: 'yearly', label: 'Yearly' },
  { id: 'both', label: 'Monthly & Yearly' },
  { id: 'one_time', label: 'One Time' },
  { id: 'lifetime', label: 'Lifetime' },
];

const LICENSE_TYPES: { id: LicenseType; label: string }[] = [
  { id: 'monthly', label: 'Monthly' },
  { id: 'yearly', label: 'Yearly' },
  { id: 'one_time', label: 'One Time' },
  { id: 'lifetime', label: 'Lifetime' }
];

const SERVICE_ICONS = [
  { id: 'Globe', icon: Globe },
  { id: 'Smartphone', icon: Smartphone },
  { id: 'BarChart3', icon: BarChart3 },
  { id: 'Monitor', icon: Monitor },
  { id: 'LayoutGrid', icon: LayoutGrid },
  { id: 'Cloud', icon: Cloud },
  { id: 'ShoppingCart', icon: ShoppingCart },
  { id: 'Palette', icon: Palette },
  { id: 'Search', icon: Search },
  { id: 'RefreshCcw', icon: RefreshCcw },
  { id: 'ShieldCheck', icon: ShieldCheck },
  { id: 'Megaphone', icon: Megaphone },
  { id: 'Cpu', icon: Cpu },
  { id: 'Layers', icon: Layers },
  { id: 'MessageSquare', icon: MessageSquare },
  { id: 'FileText', icon: FileText },
  { id: 'Zap', icon: Zap },
  { id: 'Target', icon: Target },
  { id: 'Lightbulb', icon: Lightbulb }
];

const INDUSTRY_ICONS = [
  { id: 'Briefcase', icon: Briefcase },
  { id: 'Building2', icon: Building2 },
  { id: 'Stethoscope', icon: Stethoscope },
  { id: 'Home', icon: Home },
  { id: 'ShoppingCart', icon: ShoppingCart },
  { id: 'Factory', icon: Factory },
  { id: 'GraduationCap', icon: GraduationCap },
  { id: 'Bed', icon: Bed },
  { id: 'Utensils', icon: Utensils },
  { id: 'Truck', icon: Truck },
  { id: 'Cpu', icon: Cpu },
  { id: 'Zap', icon: Zap },
  { id: 'ShieldCheck', icon: ShieldCheck },
  { id: 'HeartPulse', icon: HeartPulse },
  { id: 'Scale', icon: Scale },
  { id: 'Landmark', icon: Landmark },
  { id: 'Flower2', icon: Flower2 }
];

const CURRENCIES = [
  { code: 'USD', symbol: '$' },
  { code: 'CAD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

interface CMSCategoryManagerProps {
  category: ManagedCategory | 'HERO';
}

export function CMSCategoryManager({ category: activeTab }: CMSCategoryManagerProps) {
  const { toast } = useToast();
  const { user } = useUser();
  const { hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const router = useRouter();
  
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFormTab, setActiveFormTab] = useState('general');
  const [activeEditorMode, setActiveEditorMode] = useState<'visual' | 'code'>('visual');
  const [lastAutoSave, setLastAutoSave] = useState<Date | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const featuredImageRef = useRef<HTMLInputElement>(null);
  const ogImageInputRef = useRef<HTMLInputElement>(null);
  const blockImageRef = useRef<HTMLInputElement>(null);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedNode, setSelectedNode] = useState<ManagedContentNode | null>(null);

  // --- MEDIA RELIABILITY MESH ---
  const [localPreviews, setLocalPreviews] = useState<Record<string, string>>({});
  const [uploadProgressMesh, setUploadProgressMesh] = useState<Record<string, number>>({});
  const [uploadErrors, setUploadErrors] = useState<Record<string, string>>({});

  const canManage = hasPermission(APN_PERMISSIONS.CMS_MANAGE);
  
  const [form, setForm] = useState({
    title: '', slug: '', description: '', category: (activeTab === 'HERO' ? 'SYSTEM' : activeTab) as ManagedCategory,
    toolCategory: 'Frontend' as ToolCategory,
    status: 'draft' as ManagedStatus, displayOrder: 0, icon: 'Cpu', image: '', websiteUrl: '', isPublic: true,
    seo: { title: '', description: '', keywords: [] as string[], canonicalUrl: '', ogImage: '', robotsIndex: true }, 
    body: { html: '', css: '' }, 
    metadata: {
      authorUid: '',
      authorName: '',
      publishDate: format(new Date(), 'yyyy-MM-dd'),
      tags: [] as string[],
      blogCategory: '',
      templateId: '',
      templateFields: {} as Record<string, string>,
      basePrice: '',
      baseCurrency: 'USD',
      billingAvailability: 'both' as BillingAvailability,
      pricingMode: 'AUTO_CONVERSION' as PricingMode,
      monthlyPrice: '',
      yearlyPrice: '',
      monthlyDiscount: '',
      yearlyDiscount: '',
      features: [] as string[],
      isPopular: false,
      showInComparison: false,
      comparisonMetrics: {} as Record<string, any>,
      ctaText: 'Initialize Discovery',
      serviceCategoryId: '',
      packageCategoryIds: [] as string[],
      additionalMedia: [] as string[],
      pageAssignment: 'NONE',
      // --- BLOCK METADATA ---
      blockType: 'HERO',
      blockData: {} as any,
      // --- PORTFOLIO METADATA ---
      showcaseProjectId: '',
      liveUrl: '',
      caseStudyUrl: '',
      // --- REQUIREMENT METADATA ---
      onboardingKey: '',
      instructionalNarrative: '',
      isMandatory: true,
      dataType: 'TEXT'
    } as any
  });

  const constraints = useMemo(() => {
    if (activeTab === 'HERO') return [where('isDeleted', '==', true)]; 
    return [
      where('category', '==', activeTab),
      orderBy('isDeleted', 'asc'),
      orderBy('status', 'asc'),
      orderBy('displayOrder', 'asc')
    ];
  }, [activeTab]);

  const { data: catNodes, loading: loadingNodes } = useQueryMesh<ManagedContentNode>('managed_content', constraints, 500);
  const { data: serviceCategories } = useQueryMesh<any>('managed_content', [where('category', '==', 'SERVICE_CATEGORY'), where('status', '==', 'published')], 100);
  const { data: packageCategories } = useQueryMesh<any>('managed_content', [where('category', '==', 'PACKAGE_CATEGORY'), where('status', '==', 'published')], 100);
  const { data: projects } = useQueryMesh<any>('projects', [where('isDeleted', '==', false)], 500);
  
  const { data: heroDoc } = useDocMesh<any>('managed_content', 'hero-configuration');

  const [heroForm, setHeroForm] = useState({
    badge: "Operational Intelligence Mesh V8.0",
    title: "Accelerate Scale. \nCommand Success.",
    subtitle: "The definitive integrated ecosystem for global enterprise management and mission-critical production.",
    primaryCtaText: "Initialize Protocol", primaryCtaLink: "/dashboard",
    secondaryCtaText: "The Collective", secondaryCtaLink: "/team",
    animationPreset: "BRAND_VISUAL" as HeroAnimationPreset,
    animationSpeed: 1.0,
    animationScale: 1.0,
    isVisible: true,
    customCanvasCode: ''
  });

  useEffect(() => {
    if (heroDoc) {
      setHeroForm({
        badge: heroDoc.badge || "Operational Intelligence Mesh V8.0",
        title: heroDoc.title || "Accelerate Scale. \nCommand Success.",
        subtitle: heroDoc.subtitle || "The definitive integrated ecosystem for global enterprise management and mission-critical production.",
        primaryCtaText: heroDoc.primaryCtaText || "Initialize Protocol",
        primaryCtaLink: heroDoc.primaryCtaLink || "/dashboard",
        secondaryCtaText: heroDoc.secondaryCtaText || "The Collective",
        secondaryCtaLink: heroDoc.secondaryCtaLink || "/team",
        animationPreset: heroDoc.animationPreset || 'BRAND_VISUAL',
        animationSpeed: heroDoc.animationSpeed || 1.0,
        animationScale: heroDoc.animationScale || 1.0,
        isVisible: heroDoc.isVisible ?? true,
        customCanvasCode: heroDoc.customCanvasCode || ''
      });
    }
  }, [heroDoc]);

  // --- AUTOSAVE PROTOCOL ---
  useEffect(() => {
    if (!['BLOG', 'SERVICE', 'INDUSTRY', 'BLOCK', 'CUSTOM', 'PORTFOLIO'].includes(activeTab) || !isDialogOpen || !selectedNode?.id) return;
    
    const timer = setTimeout(async () => {
      if (form.body.html !== selectedNode.body?.html && form.body.html.length > 0) {
        try {
          const result = await saveContentVersion(selectedNode.id, form.body, 'Automated Registry Snapshot');
          if (result.success) {
            setLastAutoSave(new Date());
          }
        } catch (e) {
          console.warn('[AUTOSAVE] Registry handshake deferred.');
        }
      }
    }, 30000);
    
    return () => clearTimeout(timer);
  }, [form.body.html, isDialogOpen, activeTab, selectedNode?.id, selectedNode?.body?.html]);

  const handleTitleChange = (title: string) => {
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    setForm(prev => ({ ...prev, title, slug: prev.slug.startsWith('new-node-') || !prev.slug ? slug : prev.slug }));
  };

  // --- ENHANCED MEDIA PROPAGATION HUB ---
  const handleAssetUpload = async (e: React.ChangeEvent<HTMLInputElement>, path: string) => {
    const file = e.target.files?.[0];
    if (!file || !user || !storage) return;

    if (file.size > MAX_FILE_SIZE) {
      toast({ variant: 'destructive', title: 'File Too Large', description: 'Technical limit is 10MB.' });
      return;
    }

    // 1. Immediate Visual Handshake (Preview)
    const previewUrl = URL.createObjectURL(file);
    setLocalPreviews(prev => ({ ...prev, [path]: previewUrl }));
    setUploadProgressMesh(prev => ({ ...prev, [path]: 1 }));
    setUploadErrors(prev => ({ ...prev, [path]: '' }));

    try {
      // 2. High-Fidelity Optimization
      const optimizedBlob = await optimizeImageToWebP(file);
      const timestamp = Date.now();
      const safeName = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-z0-9.]/gi, '_').toLowerCase();
      const storagePath = `cms/${activeTab}/${timestamp}_${safeName}.webp`;
      const storageRef = ref(storage, storagePath);
      
      const uploadTask = uploadBytesResumable(storageRef, optimizedBlob);

      uploadTask.on('state_changed', 
        (snap) => {
          const progress = (snap.bytesTransferred / snap.totalBytes) * 100;
          setUploadProgressMesh(prev => ({ ...prev, [path]: Math.max(progress, 1) }));
        },
        (err) => { 
          setUploadErrors(prev => ({ ...prev, [path]: err.message }));
          setUploadProgressMesh(prev => ({ ...prev, [path]: 0 }));
          toast({ variant: 'destructive', title: 'Upload Failed', description: err.message });
        },
        async () => {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          setUploadProgressMesh(prev => ({ ...prev, [path]: 0 }));
          
          if (path.startsWith('metadata.')) {
             const field = path.replace('metadata.', '');
             setForm(prev => ({ ...prev, metadata: { ...prev.metadata, [field]: url } }));
          } else if (path === 'additionalMedia') {
             setForm(prev => ({ 
               ...prev, 
               metadata: { 
                 ...prev.metadata, 
                 additionalMedia: [...(prev.metadata.additionalMedia || []), url] 
               } 
             }));
          } else if (path.startsWith('seo.')) {
             const field = path.replace('seo.', '');
             setForm(prev => ({ ...prev, seo: { ...prev.seo, [field]: url } }));
          } else {
             setForm(prev => ({ ...prev, [path as any]: url }));
          }

          setLocalPreviews(prev => {
            const next = { ...prev };
            delete next[path];
            return next;
          });
          toast({ title: 'Media Node Stabilized' });
          URL.revokeObjectURL(previewUrl);
        }
      );
    } catch (err: any) { 
      setUploadErrors(prev => ({ ...prev, [path]: err.message }));
      setUploadProgressMesh(prev => ({ ...prev, [path]: 0 }));
    }
  };

  const handleSaveNode = async () => {
    if (!user) return;
    setIsProcessing('save_node');
    try {
      const res = await stabilizeManagedNode({ ...form, id: selectedNode?.id });
      if (res.success) {
        toast({ title: "Node Synchronized" });
        setIsDialogOpen(false);
      } else {
        toast({ variant: 'destructive', title: 'Sync Failed', description: res.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleSaveConfig = async (docId: string, data: any) => {
    if (!user || !db) return;
    setIsProcessing(docId);
    try {
      await setDoc(doc(db, 'managed_content', docId), {
        ...data,
        updatedAt: serverTimestamp(),
        updatedBy: user.uid
      }, { merge: true });
      toast({ title: "Configuration Stabilized" });
    } finally {
      setIsProcessing(null);
    }
  };

  const handlePurge = async (id: string) => {
    if (!confirm('Execute clinical removal of this node from the registry?')) return;
    const res = await purgeManagedNode(id);
    if (res.success) toast({ title: "Node Purged" });
  };

  const togglePackageCategory = (catId: string) => {
    const current = form.metadata.packageCategoryIds || [];
    const updated = current.includes(catId) ? current.filter((id: string) => id !== catId) : [...current, catId];
    setForm({ ...form, metadata: { ...form.metadata, packageCategoryIds: updated } });
  };

  const addRepeatableItem = (path: string, defaultValue: any = '') => {
     const current = form.metadata[path] || [];
     setForm({ ...form, metadata: { ...form.metadata, [path]: [...current, defaultValue] } });
  };

  const updateRepeatableItem = (path: string, idx: number, val: any) => {
     const current = [...(form.metadata[path] || [])];
     current[idx] = val;
     setForm({ ...form, metadata: { ...form.metadata, [path]: current } });
  };

  const removeRepeatableItem = (path: string, idx: number) => {
     const current = [...(form.metadata[path] || [])];
     current.splice(idx, 1);
     setForm({ ...form, metadata: { ...form.metadata, [path]: current } });
  };

  const updateMetadataField = (field: string, val: any) => {
     setForm(prev => ({ ...prev, metadata: { ...prev.metadata, [field]: val } }));
  };

  const openNodeDialog = (node: any = null) => {
    setActiveFormTab('general');
    setActiveEditorMode('visual');
    setLastAutoSave(null);
    setLocalPreviews({});
    setUploadProgressMesh({});
    setUploadErrors({});
    if (node) {
      setSelectedNode(node);
      setForm({
        title: node.title || '',
        slug: node.slug || '',
        description: node.description || '',
        category: node.category || activeTab,
        toolCategory: node.toolCategory || 'Frontend',
        status: node.status || 'draft',
        displayOrder: node.displayOrder || 0,
        icon: node.icon || 'Zap',
        image: node.image || '',
        websiteUrl: node.websiteUrl || '',
        isPublic: node.isPublic ?? true,
        seo: {
          title: node.seo?.title || '',
          description: node.seo?.description || '',
          keywords: node.seo?.keywords || [],
          canonicalUrl: node.seo?.canonicalUrl || '',
          ogImage: node.seo?.ogImage || '',
          robotsIndex: node.seo?.robotsIndex ?? true
        },
        body: {
          html: node.body?.html || '',
          css: node.body?.css || ''
        },
        metadata: node.metadata || { 
          authorUid: user?.uid || '',
          authorName: user?.displayName || '',
          publishDate: format(new Date(), 'yyyy-MM-dd'),
          tags: [],
          blogCategory: '',
          serviceCategoryId: '', 
          packageCategoryIds: [],
          basePrice: '', 
          features: [], 
          additionalMedia: [],
          billingAvailability: 'both',
          pricingMode: 'AUTO_CONVERSION',
          monthlyPrice: '',
          yearlyPrice: '',
          monthlyDiscount: '',
          yearlyDiscount: '',
          baseCurrency: 'USD',
          showInComparison: false,
          comparisonMetrics: {},
          pageAssignment: 'NONE',
          blockType: 'HERO',
          blockData: {},
          showcaseProjectId: '',
          liveUrl: '',
          caseStudyUrl: '',
          onboardingKey: '',
          instructionalNarrative: '',
          isMandatory: true,
          dataType: 'TEXT'
        }
      });
    } else {
      setSelectedNode(null);
      setForm({ 
        title: '', slug: '', description: '',
        category: (activeTab === 'HERO' ? 'SYSTEM' : activeTab) as ManagedCategory,
        toolCategory: 'Frontend',
        status: 'draft', displayOrder: 0,
        icon: activeTab === 'SERVICE' ? 'Zap' : activeTab === 'INDUSTRY' ? 'Briefcase' : activeTab === 'PORTFOLIO' ? 'Star' : activeTab === 'REQUIREMENT' ? 'ClipboardList' : 'Cpu',
        image: '',
        websiteUrl: '',
        isPublic: true,
        seo: { title: '', description: '', keywords: [], canonicalUrl: '', ogImage: '', robotsIndex: true },
        body: { html: '', css: '' },
        metadata: { 
          authorUid: user?.uid || '',
          authorName: user?.displayName || '',
          publishDate: format(new Date(), 'yyyy-MM-dd'),
          tags: [],
          blogCategory: '',
          serviceCategoryId: '', 
          packageCategoryIds: [], 
          basePrice: '', 
          features: [], 
          additionalMedia: [],
          billingAvailability: 'both',
          pricingMode: 'AUTO_CONVERSION',
          monthlyPrice: '',
          yearlyPrice: '',
          monthlyDiscount: '',
          yearlyDiscount: '',
          baseCurrency: 'USD',
          showInComparison: false,
          comparisonMetrics: {},
          pageAssignment: 'NONE',
          blockType: 'HERO',
          blockData: {},
          showcaseProjectId: '',
          liveUrl: '',
          caseStudyUrl: '',
          onboardingKey: '',
          instructionalNarrative: '',
          isMandatory: true,
          dataType: 'TEXT'
        } 
      });
    }
    setIsDialogOpen(true);
  };

  const insertBlogSnippet = (html: string) => {
    setForm(prev => ({
      ...prev,
      body: {
        ...prev.body,
        html: prev.body.html + "\n" + html
      }
    }));
  };

  const BLOG_TOOLBAR = [
    { label: 'H1', icon: Heading1, html: '<h1>Heading 1</h1>' },
    { label: 'H2', icon: Heading2, html: '<h2>Heading 2</h2>' },
    { label: 'H3', icon: Heading3, html: '<h3>Heading 3</h3>' },
    { label: 'Bold', icon: Bold, html: '<b>Bold Text</b>' },
    { label: 'Italic', icon: Italic, html: '<i>Italic Text</i>' },
    { label: 'Quote', icon: Quote, html: '<blockquote>"Professional Insight Mesh"</blockquote>' },
    { label: 'List', icon: ListIcon, html: '<ul>\n  <li>Node 1</li>\n  <li>Node 2</li>\n</ul>' },
    { label: 'Link', icon: LinkIcon, html: '<a href="#" class="accent">Internal Link</a>' },
    { label: 'Button', icon: MousePointer2, html: '<div class="btn-container"><a href="/dashboard" class="btn">Registry Access</a></div>' },
    { label: 'Image', icon: ImageIcon, html: '<figure>\n  <img src="https://picsum.photos/seed/apn/800/400" alt="Technical Discovery">\n  <figcaption>Technical Visualization Node 01</figcaption>\n</figure>' },
    { label: 'Table', icon: TableIcon, html: '<table>\n  <thead>\n    <tr><th>Parameter</th><th>Value</th></tr>\n  </thead>\n  <tbody>\n    <tr><td>Latency</td><td>24ms</td></tr>\n  </tbody>\n</table>' }
  ];

  const previewContent = useMemo(() => {
    const bodyContent = form.body.html || '<p class="opacity-40 uppercase font-black text-xs text-center py-20">Registry Quiescent: Awaiting Content Payload</p>';
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { padding: 40px; font-family: sans-serif; line-height: 1.8; font-size: 16px; background: #fff; color: #1a1a1a; }
            h1, h2, h3 { color: #082A52; }
            .accent { color: #0C92A1; font-weight: 800; }
            .btn-container { margin: 2rem 0; }
            .btn { background: #082A52; color: #fff; padding: 12px 24px; border-radius: 12px; text-decoration: none; font-weight: 800; text-transform: uppercase; font-size: 11px; }
            ${form.body.css || ''}
          </style>
        </head>
        <body>
          ${bodyContent}
        </body>
      </html>
    `;
  }, [form.body]);

  const MediaUploadNode = ({ path, label, description, icon: Icon = ImageIcon }: { path: string, label: string, description: string, icon?: any }) => {
    const progress = uploadProgressMesh[path] || 0;
    const error = uploadErrors[path];
    const preview = localPreviews[path];
    
    // Resolve value from form (handle deep paths like metadata.clientLogo)
    const getValue = () => {
      if (path.startsWith('metadata.')) return form.metadata[path.replace('metadata.', '')];
      if (path.startsWith('seo.')) return form.seo[path.replace('seo.', '') as keyof typeof form.seo];
      return (form as any)[path];
    };
    
    const value = getValue();

    return (
      <div className="space-y-4">
        <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">{label}</Label>
        <div className="flex flex-col sm:flex-row items-center gap-8 p-8 bg-secondary/5 rounded-[2.5rem] border border-border/50 group hover:border-primary/30 transition-all">
           <div className="relative group/asset shrink-0">
              <div className="w-24 h-24 bg-background rounded-2xl border-2 border-border/50 flex items-center justify-center overflow-hidden shadow-inner relative">
                 {(preview || value) ? (
                   <Image src={preview || value} alt="" fill className="object-contain p-2" unoptimized />
                 ) : (
                   <Icon className="w-8 h-8 text-muted-foreground/20" />
                 )}
                 
                 {progress > 0 && (
                   <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2 z-20">
                      <Loader2 className="w-5 h-5 animate-spin text-primary" />
                      <span className="text-[8px] font-black">{Math.round(progress)}%</span>
                   </div>
                 )}
                 
                 {error && (
                   <div className="absolute inset-0 bg-destructive/10 flex items-center justify-center z-20">
                      <ShieldAlert className="w-6 h-6 text-destructive" />
                   </div>
                 )}
              </div>
              <button 
                type="button"
                onClick={() => {
                  if (path === 'image') featuredImageRef.current?.click();
                  else if (path === 'metadata.clientLogo') logoInputRef.current?.click();
                  else if (path === 'seo.ogImage') ogImageInputRef.current?.click();
                }}
                className="absolute -bottom-2 -right-2 p-2.5 bg-primary text-white rounded-xl shadow-xl hover:scale-110 active:scale-95 transition-all z-30"
              >
                <Upload className="w-4 h-4" />
              </button>
           </div>
           <div className="flex-1 space-y-2 text-center sm:text-left">
              <p className="text-sm font-black uppercase tracking-tight">{label}</p>
              <p className="text-[9px] font-medium text-muted-foreground leading-relaxed uppercase tracking-widest">{description}</p>
              {error && <p className="text-[8px] font-bold text-destructive uppercase tracking-widest mt-2">{error}</p>}
           </div>
        </div>
        <input 
          type="file" 
          ref={path === 'image' ? featuredImageRef : path === 'metadata.clientLogo' ? logoInputRef : ogImageInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={e => handleAssetUpload(e, path)} 
        />
      </div>
    );
  };

  if (!permissionsLoaded) return <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            {activeTab === 'HERO' ? 'Hero Architect' : activeTab.replace(/_/g, ' ')}
          </h1>
          <p className="text-muted-foreground text-lg font-medium">Orchestrate the registry nodes for {activeTab}.</p>
        </div>
        {activeTab !== 'HERO' && !activeTab.includes('_PAGE') && !['ABOUT', 'TEAM', 'PRICING_PAGE'].includes(activeTab) && (
          <button onClick={() => openNodeDialog()} className="h-14 px-10 rounded-[2rem] shadow-2xl bg-primary text-white font-black uppercase text-xs tracking-widest gap-2 flex items-center">
            <Plus className="w-5 h-5 mr-2" /> Initialize Node
          </button>
        )}
      </div>

      {activeTab === 'HERO' ? (
        <Card className="border-none glass-card p-10 space-y-10">
           <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
              <div className="space-y-8">
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-primary ml-1">Hero Title</Label>
                    <Textarea value={heroForm.title} onChange={e => setHeroForm({...heroForm, title: e.target.value})} className="text-3xl font-black min-h-[120px] rounded-3xl" />
                 </div>
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-primary ml-1">Subtitle narrative</Label>
                    <Textarea value={heroForm.subtitle} onChange={e => setHeroForm({...heroForm, subtitle: e.target.value})} className="rounded-2xl" />
                 </div>
                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Primary CTA</Label>
                       <Input value={heroForm.primaryCtaText} onChange={e => setHeroForm({...heroForm, primaryCtaText: e.target.value})} className="h-11 rounded-xl" />
                    </div>
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Secondary CTA</Label>
                       <Input value={heroForm.secondaryCtaText} onChange={e => setHeroForm({...heroForm, secondaryCtaText: e.target.value})} className="h-11 rounded-xl" />
                    </div>
                 </div>
                 <div className="space-y-4 pt-4 border-t border-border/10">
                    <Label className="text-[10px] font-black uppercase text-primary ml-1">Animation Protocol</Label>
                    <Select value={heroForm.animationPreset} onValueChange={(v: any) => setHeroForm({...heroForm, animationPreset: v})}>
                       <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                       <SelectContent className="rounded-xl">
                          {HERO_ANIMATIONS.map(anim => (
                             <SelectItem key={anim.id} value={anim.id} className="text-xs font-bold">{anim.name}</SelectItem>
                          ))}
                       </SelectContent>
                    </Select>
                 </div>
              </div>
              <div className="space-y-6">
                 <Label className="text-[10px] font-black uppercase text-primary ml-1">Live Projection</Label>
                 <div className="aspect-video w-full bg-slate-900 rounded-[3rem] border-4 border-gray-800 shadow-3xl overflow-hidden relative">
                    <HeroAnimation preset={heroForm.animationPreset} speed={heroForm.animationSpeed} />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent p-12 flex flex-col justify-center">
                       <Badge variant="outline" className="text-white border-white/20 w-fit mb-4">{heroForm.badge}</Badge>
                       <h2 className="text-4xl font-black text-white uppercase whitespace-pre-wrap">{heroForm.title}</h2>
                    </div>
                 </div>
              </div>
           </div>
           <div className="pt-8 border-t border-border/20 flex justify-end">
              <Button onClick={() => handleSaveConfig('hero-configuration', heroForm)} disabled={isProcessing === 'hero-configuration'} className="h-14 px-12 rounded-[2rem] shadow-2xl">
                 {isProcessing === 'hero-configuration' ? <Loader2 className="animate-spin mr-2" /> : <Save className="mr-2" />} Stabilize Hero
              </Button>
           </div>
        </Card>
      ) : (
        <Card className="border-none glass-card overflow-hidden shadow-2xl">
           <Table>
              <TableHeader>
                 <TableRow>
                   <TableHead>Identity Node</TableHead>
                   <TableHead>Status</TableHead>
                   <TableHead className="text-center">Order</TableHead>
                   <TableHead className="text-right">Actions</TableHead>
                 </TableRow>
              </TableHeader>
              <TableBody>
                 {loadingNodes ? (
                   <TableRow><TableCell colSpan={4} className="p-12 text-center"><Loader2 className="animate-spin text-primary mx-auto" /></TableCell></TableRow>
                 ) : catNodes.length === 0 ? (
                   <TableRow><TableCell colSpan={4} className="p-24 text-center opacity-40 uppercase font-black text-xs">Registry Quiescent</TableCell></TableRow>
                 ) : catNodes.map((n) => (
                   <TableRow key={n.id} className="group hover:bg-primary/[0.02] transition-all">
                      <TableCell>
                         <div className="flex items-center gap-4">
                            <div className={cn(
                               "w-12 h-12 rounded-2xl bg-secondary/10 flex items-center justify-center border group-hover:scale-110 transition-all",
                               n.status === 'published' ? "bg-primary/10 border-primary/20 text-primary" : "bg-secondary/10 border-border/50"
                            )}>
                               {activeTab === 'BLOG' ? <FileText className="w-6 h-6" /> : activeTab === 'BLOCK' ? <Layers className="w-6 h-6" /> : activeTab === 'PORTFOLIO' ? <Star className="w-6 h-6" /> : activeTab === 'REQUIREMENT' ? <ClipboardList className="w-6 h-6" /> : <Layers className="w-6 h-6" />}
                            </div>
                            <div>
                               <p className="font-black text-sm uppercase tracking-tight">{n.title}</p>
                               <p className="text-[9px] font-mono opacity-40 uppercase tracking-widest">{n.slug}</p>
                            </div>
                         </div>
                      </TableCell>
                      <TableCell><StatusIndicator status={n.status} label={n.status} /></TableCell>
                      <TableCell className="text-center"><Badge variant="outline" className="font-mono text-[8px] h-5">{n.displayOrder}</Badge></TableCell>
                      <TableCell className="text-right">
                         <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="icon" onClick={() => openNodeDialog(n)} className="h-10 w-10 rounded-xl hover:bg-primary/10 hover:text-primary"><Edit3 className="w-4.5 h-4.5" /></Button>
                            <Button variant="ghost" size="icon" onClick={() => handlePurge(n.id)} className="h-10 w-10 rounded-xl text-destructive hover:bg-destructive/10"><Trash2 className="w-4.5 h-4.5" /></Button>
                         </div>
                      </TableCell>
                   </TableRow>
                 ))}
              </TableBody>
           </Table>
        </Card>
      )}

      {/* NODE ARCHITECT DIALOG */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-6xl rounded-[3rem] p-0 overflow-hidden flex flex-col h-[90vh] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.4)]">
          <header className="p-8 md:p-10 border-b border-border/30 bg-secondary/5 flex justify-between items-start shrink-0">
             <div className="space-y-2">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center border border-primary/20">
                      {activeTab === 'SERVICE' ? <Zap className="w-6 h-6 text-primary" /> : activeTab === 'PACKAGES' ? <Box className="w-6 h-6 text-primary" /> : activeTab === 'BLOCK' ? <Layers className="w-6 h-6 text-primary" /> : activeTab === 'PORTFOLIO' ? <Star className="w-6 h-6 text-primary" /> : activeTab === 'REQUIREMENT' ? <ClipboardList className="w-6 h-6 text-primary" /> : <Briefcase className="w-6 h-6 text-primary" />}
                   </div>
                   <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 uppercase font-black tracking-widest">{activeTab} ARCHITECT</Badge>
                   {lastAutoSave && (
                     <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 rounded-full border border-green-500/20 animate-fade-in-up">
                        <CheckCircle2 className="w-3 h-3 text-green-500" />
                        <span className="text-[7px] font-black uppercase text-green-600">Saved {format(lastAutoSave, 'HH:mm:ss')}</span>
                     </div>
                   )}
                </div>
                <DialogTitle className="text-4xl font-black tracking-tight uppercase leading-none">
                  {form.title || `Initialize ${activeTab} Node`}
                </DialogTitle>
                <DialogDescription className="font-medium text-lg">Orchestrate a clinical technical {activeTab.toLowerCase()} mesh.</DialogDescription>
             </div>
             <Button variant="ghost" size="icon" onClick={() => setIsDialogOpen(false)} className="rounded-xl h-12 w-12"><X className="w-8 h-8" /></Button>
          </header>

          <Tabs value={activeFormTab} onValueChange={setActiveFormTab} className="flex-1 flex flex-col overflow-hidden">
             <div className="px-10 border-b border-border/20 bg-background/50 backdrop-blur-md sticky top-0 z-20">
                <TabsList className="bg-transparent h-16 p-0 gap-10">
                   <TabsTrigger value="general" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent font-black uppercase text-[10px] tracking-widest gap-2">
                      <Briefcase className="w-4 h-4" /> General Mesh
                   </TabsTrigger>
                   {activeTab === 'BLOCK' && (
                     <TabsTrigger value="block" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent font-black uppercase text-[10px] tracking-widest gap-2">
                        <Target className="w-4 h-4" /> Block Mesh
                     </TabsTrigger>
                   )}
                   {activeTab === 'PORTFOLIO' && (
                     <TabsTrigger value="portfolio" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent font-black uppercase text-[10px] tracking-widest gap-2">
                        <Star className="w-4 h-4" /> Portfolio Mesh
                     </TabsTrigger>
                   )}
                   {activeTab === 'REQUIREMENT' && (
                     <TabsTrigger value="requirement" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent font-black uppercase text-[10px] tracking-widest gap-2">
                        <ClipboardList className="w-4 h-4" /> Readiness Protocol
                     </TabsTrigger>
                   )}
                   {activeTab === 'PACKAGES' && (
                     <>
                        <TabsTrigger value="capital" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent font-black uppercase text-[10px] tracking-widest gap-2">
                           <Banknote className="w-4 h-4" /> Capital Protocol
                        </TabsTrigger>
                        <TabsTrigger value="comparison" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent font-black uppercase text-[10px] tracking-widest gap-2">
                           <ListTodo className="w-4 h-4" /> Comparison Mesh
                        </TabsTrigger>
                     </>
                   )}
                   <TabsTrigger value="content" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent font-black uppercase text-[10px] tracking-widest gap-2">
                      <Terminal className="w-4 h-4" /> Content Architect
                   </TabsTrigger>
                   <TabsTrigger value="media" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent font-black uppercase text-[10px] tracking-widest gap-2">
                      <ImageIcon className="w-4 h-4" /> Visual Assets
                   </TabsTrigger>
                   <TabsTrigger value="seo" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent font-black uppercase text-[10px] tracking-widest gap-2">
                      <SearchCode className="w-4 h-4" /> Discovery Node
                   </TabsTrigger>
                </TabsList>
             </div>

             <div className="flex-1 overflow-y-auto custom-scrollbar p-10">
                <TabsContent value="general" className="mt-0 space-y-12 animate-fade-in-up">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      <div className="space-y-8">
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Registry Title</Label>
                            <Input 
                              placeholder="e.g. Hero Section V8"
                              value={form.title} 
                              onChange={e => handleTitleChange(e.target.value)} 
                              className="h-14 text-xl font-black rounded-2xl" 
                            />
                         </div>
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Registry Slug</Label>
                            <div className="relative">
                               <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                               <Input 
                                placeholder="node-identifier" 
                                value={form.slug} 
                                onChange={e => setForm({...form, slug: e.target.value})} 
                                className="pl-12 font-mono text-xs h-12 rounded-xl bg-secondary/5" 
                               />
                            </div>
                         </div>
                         {activeTab === 'BLOCK' && (
                           <>
                              <div className="space-y-2 animate-fade-in-up">
                                 <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Page Assignment</Label>
                                 <Select value={form.metadata.pageAssignment} onValueChange={v => updateMetadataField('pageAssignment', v)}>
                                    <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="No Assignment" /></SelectTrigger>
                                    <SelectContent className="rounded-xl">
                                       <SelectItem value="NONE">NO ASSIGNMENT</SelectItem>
                                       <SelectItem value="HOME">HOME PAGE</SelectItem>
                                       <SelectItem value="ABOUT">ABOUT PAGE</SelectItem>
                                       <SelectItem value="TEAM">TEAM PAGE</SelectItem>
                                       <SelectItem value="SERVICES">SERVICES PAGE</SelectItem>
                                       <SelectItem value="INDUSTRIES">INDUSTRIES PAGE</SelectItem>
                                       <SelectItem value="PRICING">PRICING PAGE</SelectItem>
                                       <SelectItem value="PORTFOLIO">PORTFOLIO PAGE</SelectItem>
                                    </SelectContent>
                                 </Select>
                              </div>
                              <div className="space-y-2 animate-fade-in-up">
                                 <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Block Archetype</Label>
                                 <Select value={form.metadata.blockType} onValueChange={v => updateMetadataField('blockType', v)}>
                                    <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                                    <SelectContent className="rounded-xl">
                                       {BLOCK_TYPES.map(bt => {
                                          const Icon = bt.icon;
                                          return (
                                            <SelectItem key={bt.id} value={bt.id}>
                                               <div className="flex items-center gap-3">
                                                  <Icon className="w-4 h-4" />
                                                  <span>{bt.label}</span>
                                               </div>
                                            </SelectItem>
                                          );
                                       })}
                                    </SelectContent>
                                 </Select>
                              </div>
                           </>
                         )}
                         {(activeTab === 'SERVICE' || activeTab === 'PACKAGES') && (
                           <div className="space-y-2 animate-fade-in-up">
                              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Service Category</Label>
                              <Select value={form.metadata.serviceCategoryId} onValueChange={v => updateMetadataField('serviceCategoryId', v)}>
                                 <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Select Category" /></SelectTrigger>
                                 <SelectContent className="rounded-xl">
                                    {serviceCategories.map((sc: any) => (
                                       <SelectItem key={sc.id} value={sc.id}>{sc.title}</SelectItem>
                                    ))}
                                 </SelectContent>
                              </Select>
                              <p className="text-[8px] font-bold text-muted-foreground uppercase ml-1">Required to group solutions in the Discovery Hub.</p>
                           </div>
                         )}
                         {activeTab === 'PACKAGES' && (
                            <div className="space-y-2 animate-fade-in-up">
                               <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Package Categories (Multi)</Label>
                               <div className="flex flex-wrap gap-2 p-4 bg-secondary/5 rounded-2xl border border-border/50">
                                  {packageCategories.map((pc: any) => (
                                    <Badge 
                                      key={pc.id} 
                                      onClick={() => togglePackageCategory(pc.id)}
                                      variant={form.metadata.packageCategoryIds?.includes(pc.id) ? 'default' : 'outline'}
                                      className="cursor-pointer px-3 py-1.5 rounded-xl uppercase font-black text-[8px] border-primary/20"
                                    >
                                       {pc.title}
                                    </Badge>
                                  ))}
                               </div>
                            </div>
                         )}
                      </div>
                      <div className="space-y-6">
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Status Protocol</Label>
                            <Select value={form.status} onValueChange={(v: any) => setForm({...form, status: v})}>
                               <SelectTrigger className="h-12 rounded-2xl"><SelectValue /></SelectTrigger>
                               <SelectContent className="rounded-xl">
                                  <SelectItem value="draft">DRAFT NODE</SelectItem>
                                  <SelectItem value="published">PUBLISHED LIVE</SelectItem>
                                  <SelectItem value="archived">ARCHIVED</SelectItem>
                               </SelectContent>
                            </Select>
                         </div>
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Display Sort Order</Label>
                            <Input 
                              type="number" 
                              value={form.displayOrder} 
                              onChange={e => setForm({...form, displayOrder: parseInt(e.target.value) || 0})} 
                              className="h-12 rounded-xl font-bold"
                            />
                         </div>
                         {(activeTab === 'SERVICE' || activeTab === 'INDUSTRY') && (
                           <div className="space-y-2 animate-fade-in-up">
                              <Label className="text-[10px] font-black uppercase text-primary ml-1">Visual Symbol (Icon)</Label>
                              <div className="grid grid-cols-6 gap-2 p-4 bg-secondary/5 rounded-2xl border border-border/50 overflow-y-auto max-h-40 custom-scrollbar">
                                 {(activeTab === 'SERVICE' ? SERVICE_ICONS : INDUSTRY_ICONS).map(i => {
                                   const Icon = i.icon;
                                   return (
                                     <button 
                                       key={i.id} 
                                       onClick={() => setForm({...form, icon: i.id})}
                                       className={cn(
                                         "w-10 h-10 rounded-lg flex items-center justify-center border transition-all",
                                         form.icon === i.id ? "bg-primary text-white border-primary shadow-lg" : "bg-background text-muted-foreground border-border/50 hover:border-primary/20"
                                       )}
                                       title={i.id}
                                     >
                                        <Icon className="w-5 h-5" />
                                     </button>
                                   );
                                 })}
                              </div>
                           </div>
                         )}
                      </div>
                   </div>
                </TabsContent>

                <TabsContent value="requirement" className="mt-0 space-y-12 animate-fade-in-up">
                   <div className="p-8 bg-secondary/5 rounded-[2.5rem] border border-border/50 space-y-10">
                      <div className="flex items-center gap-4">
                         <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 shadow-inner">
                            <ClipboardList className="w-8 h-8 text-primary" />
                         </div>
                         <div>
                            <h3 className="text-2xl font-black uppercase tracking-tight">Readiness Protocol Architect</h3>
                            <p className="text-xs font-medium text-muted-foreground">Define discovery parameters for project activation.</p>
                         </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                         <div className="space-y-8">
                            <div className="space-y-2">
                               <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Onboarding Data Key</Label>
                               <Select value={form.metadata.onboardingKey} onValueChange={v => updateMetadataField('onboardingKey', v)}>
                                  <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Select Functional Key" /></SelectTrigger>
                                  <SelectContent className="rounded-xl">
                                     {ONBOARDING_KEYS.map(k => <SelectItem key={k.id} value={k.id}>{k.label}</SelectItem>)}
                                  </SelectContent>
                               </Select>
                               <p className="text-[8px] font-bold text-muted-foreground uppercase ml-1">Connects this step to the project readiness ledger.</p>
                            </div>

                            <div className="space-y-2">
                               <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Readiness Visual (Icon)</Label>
                               <div className="grid grid-cols-6 gap-2 p-4 bg-background/50 rounded-2xl border border-border/40">
                                  {REQUIREMENT_ICONS.map(i => {
                                    const Icon = i.icon;
                                    return (
                                      <button 
                                        key={i.id} 
                                        onClick={() => setForm({...form, icon: i.id})}
                                        className={cn(
                                          "w-10 h-10 rounded-lg flex items-center justify-center border transition-all",
                                          form.icon === i.id ? "bg-primary text-white border-primary" : "bg-secondary/10 border-transparent hover:border-primary/20"
                                        )}
                                        title={i.label}
                                      >
                                         <Icon className="w-5 h-5" />
                                      </button>
                                    );
                                  })}
                               </div>
                            </div>
                         </div>

                         <div className="space-y-8">
                            <div className="space-y-2">
                               <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Instructional Narrative</Label>
                               <Textarea 
                                placeholder="Explain exactly what the client needs to provide..." 
                                value={form.metadata.instructionalNarrative} 
                                onChange={e => updateMetadataField('instructionalNarrative', e.target.value)} 
                                className="min-h-[150px] rounded-3xl"
                               />
                            </div>

                            <div className="flex items-center justify-between p-6 bg-primary/5 rounded-[2rem] border border-primary/20">
                               <div className="space-y-0.5">
                                  <Label className="text-[10px] font-black uppercase tracking-widest">Mandatory Node</Label>
                                  <p className="text-[8px] font-bold text-muted-foreground uppercase">Required for mission activation.</p>
                               </div>
                               <Switch checked={form.metadata.isMandatory} onCheckedChange={c => updateMetadataField('isMandatory', c)} />
                            </div>

                            <div className="space-y-2">
                               <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Expected Data Type</Label>
                               <Select value={form.metadata.dataType} onValueChange={v => updateMetadataField('dataType', v)}>
                                  <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                                  <SelectContent className="rounded-xl">
                                     <SelectItem value="TEXT">Text Narrative</SelectItem>
                                     <SelectItem value="FILE">File Upload</SelectItem>
                                     <SelectItem value="LINK">External Link</SelectItem>
                                     <SelectItem value="CREDENTIAL">Encrypted Credential</SelectItem>
                                     <SelectItem value="CHECKBOX">Confirmation Box</SelectItem>
                                  </SelectContent>
                               </Select>
                            </div>
                         </div>
                      </div>
                   </div>
                </TabsContent>

                <TabsContent value="portfolio" className="mt-0 space-y-12 animate-fade-in-up">
                   <div className="p-8 bg-secondary/5 rounded-[2.5rem] border border-border/50 space-y-10">
                      <div className="flex items-center gap-4">
                         <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 shadow-inner">
                            <Star className="w-8 h-8 text-primary" />
                         </div>
                         <div>
                            <h3 className="text-2xl font-black uppercase tracking-tight">Portfolio Mesh Architect</h3>
                            <p className="text-xs font-medium text-muted-foreground">Select a project node and define showcase attributes.</p>
                         </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                         <div className="space-y-6">
                            <div className="space-y-2">
                               <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Reference Project Node</Label>
                               <Select value={form.metadata.showcaseProjectId} onValueChange={v => updateMetadataField('showcaseProjectId', v)}>
                                  <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Select Project" /></SelectTrigger>
                                  <SelectContent className="rounded-xl">
                                     {projects.map(p => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}
                                  </SelectContent>
                               </Select>
                            </div>
                            <div className="space-y-2">
                               <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Live Endpoint (URL)</Label>
                               <Input value={form.metadata.liveUrl} onChange={e => updateMetadataField('liveUrl', e.target.value)} placeholder="https://..." />
                            </div>
                         </div>
                         <div className="space-y-6">
                            <div className="space-y-2">
                               <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Case Study Hub (Link)</Label>
                               <Input value={form.metadata.caseStudyUrl} onChange={e => updateMetadataField('caseStudyUrl', e.target.value)} placeholder="/blog/..." />
                            </div>
                         </div>
                      </div>
                   </div>
                </TabsContent>

                <TabsContent value="block" className="mt-0 space-y-12 animate-fade-in-up">
                   <div className="p-8 bg-secondary/5 rounded-[2.5rem] border border-border/50 space-y-10">
                      <div className="flex items-center gap-4">
                         <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 shadow-inner">
                            {React.createElement(BLOCK_TYPES.find(b => b.id === form.metadata.blockType)?.icon || Target, { className: "w-8 h-8 text-primary" })}
                         </div>
                         <div>
                            <h3 className="text-2xl font-black uppercase tracking-tight">{form.metadata.blockType} MESH ARCHITECT</h3>
                            <p className="text-xs font-medium text-muted-foreground">{BLOCK_TYPES.find(b => b.id === form.metadata.blockType)?.desc}</p>
                         </div>
                      </div>

                      {form.metadata.blockType === 'HERO' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 animate-fade-in-up">
                           <div className="space-y-6">
                              <div className="space-y-2">
                                 <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Hero Title</Label>
                                 <Input value={form.metadata.blockData?.title || ''} onChange={e => updateMetadataField('blockData', { ...form.metadata.blockData, title: e.target.value })} />
                              </div>
                              <div className="space-y-2">
                                 <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Hero Subtitle</Label>
                                 <Textarea value={form.metadata.blockData?.subtitle || ''} onChange={e => updateMetadataField('blockData', { ...form.metadata.blockData, subtitle: e.target.value })} />
                              </div>
                           </div>
                           <div className="space-y-6">
                              <div className="space-y-2">
                                 <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Primary Button Text</Label>
                                 <Input value={form.metadata.blockData?.ctaText || ''} onChange={e => updateMetadataField('blockData', { ...form.metadata.blockData, ctaText: e.target.value })} />
                              </div>
                              <div className="space-y-2">
                                 <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Primary Button Link</Label>
                                 <Input value={form.metadata.blockData?.ctaLink || ''} onChange={e => updateMetadataField('blockData', { ...form.metadata.blockData, ctaLink: e.target.value })} />
                              </div>
                           </div>
                        </div>
                      )}

                      {form.metadata.blockType === 'FEATURES' && (
                        <div className="space-y-6 animate-fade-in-up">
                           <div className="flex justify-between items-center">
                              <Label className="text-[10px] font-black uppercase tracking-widest text-primary">Feature Ledger</Label>
                              <Button variant="ghost" size="sm" onClick={() => addRepeatableItem('blockData.items', { title: '', desc: '', icon: 'Zap' })} className="text-[9px] font-black uppercase gap-2"><PlusCircle className="w-3.5 h-3.5" /> Add Node</Button>
                           </div>
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {(form.metadata.blockData?.items || []).map((item: any, idx: number) => (
                                <Card key={idx} className="p-6 bg-background relative group">
                                   <div className="grid grid-cols-1 gap-4">
                                      <Input placeholder="Feature Title" value={item.title} onChange={e => { const items = [...form.metadata.blockData.items]; items[idx].title = e.target.value; updateMetadataField('blockData', { ...form.metadata.blockData, items }); }} className="font-bold h-10" />
                                      <Textarea placeholder="Description" value={item.desc} onChange={e => { const items = [...form.metadata.blockData.items]; items[idx].desc = e.target.value; updateMetadataField('blockData', { ...form.metadata.blockData, items }); }} className="min-h-[60px] text-xs" />
                                   </div>
                                   <button onClick={() => { const items = [...form.metadata.blockData.items]; items.splice(idx, 1); updateMetadataField('blockData', { ...form.metadata.blockData, items }); }} className="absolute -top-2 -right-2 p-1.5 bg-background border border-border shadow-xl rounded-full text-destructive opacity-0 group-hover:opacity-100 transition-all"><X className="w-3.5 h-3.5" /></button>
                                </Card>
                              ))}
                           </div>
                        </div>
                      )}

                      {form.metadata.blockType === 'CUSTOM' && (
                        <div className="p-6 bg-orange-500/5 rounded-2xl border border-orange-500/20 flex gap-4 animate-fade-in-up">
                           <ShieldAlert className="w-6 h-6 text-orange-500 shrink-0" />
                           <p className="text-[10px] font-bold text-muted-foreground uppercase leading-relaxed tracking-widest">Custom blocks bypass standard blueprints. Orchestrate the HTML/CSS payload directly in the Content Architect tab.</p>
                        </div>
                      )}
                   </div>
                </TabsContent>

                <TabsContent value="content" className="mt-0 h-full animate-fade-in-up">
                   <div className="flex flex-col h-full border-2 border-border/40 rounded-[2.5rem] overflow-hidden bg-gray-950">
                      <header className="p-4 px-8 border-b border-white/5 bg-white/5 flex items-center justify-between">
                         <div className="flex items-center gap-3">
                            <Terminal className="w-4 h-4 text-primary" />
                            <span className="text-[9px] font-black uppercase tracking-widest text-white/60">Technical Payload Architect (HTML)</span>
                         </div>
                         <div className="flex items-center gap-4">
                            <div className="flex bg-gray-900 rounded-lg p-1 border border-white/10">
                               <button onClick={() => setActiveEditorMode('visual')} className={cn("px-3 py-1 rounded text-[8px] font-black uppercase", activeEditorMode === 'visual' ? "bg-primary text-white" : "text-gray-500 hover:text-white")}>Visual</button>
                               <button onClick={() => setActiveEditorMode('code')} className={cn("px-3 py-1 rounded text-[8px] font-black uppercase", activeEditorMode === 'code' ? "bg-primary text-white" : "text-gray-500 hover:text-white")}>HTML</button>
                            </div>
                            <Badge variant="outline" className="text-[7px] font-mono text-white/40 border-white/10 uppercase">MIME: text/html</Badge>
                         </div>
                      </header>

                      {activeEditorMode === 'visual' && activeTab === 'BLOG' && (
                        <div className="bg-gray-900 border-b border-white/5 p-2 flex flex-wrap gap-1 px-8">
                           {BLOG_TOOLBAR.map(tool => {
                             const Icon = tool.icon;
                             return (
                               <button key={tool.label} onClick={() => insertBlogSnippet(tool.html)} className="p-2 hover:bg-white/10 rounded-lg text-white/60 transition-all flex items-center gap-2"><Icon className="w-4 h-4" /></button>
                             );
                           })}
                        </div>
                      )}

                      <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
                         <Editor
                           value={form.body.html}
                           onValueChange={code => setForm(prev => ({ ...prev, body: { ...prev.body, html: code } }))}
                           highlight={code => Prism.highlight(code, Prism.languages.markup, 'markup')}
                           padding={0}
                           className="font-mono text-sm leading-relaxed text-gray-300"
                           textareaClassName="focus:outline-none"
                           style={{ fontFamily: '"Source Code Pro", monospace', minHeight: '100%' }}
                         />
                      </div>
                   </div>
                </TabsContent>

                <TabsContent value="media" className="mt-0 space-y-12 animate-fade-in-up">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      <MediaUploadNode 
                        path="image" 
                        label="Primary Featured Asset" 
                        description="Main image node projected in the discovery hub. Optimized to WebP mesh." 
                      />
                      <div className="p-8 bg-secondary/10 rounded-[2.5rem] border border-border/50 flex flex-col justify-center gap-4">
                         <div className="flex items-center gap-3">
                            <Info className="w-6 h-6 text-primary" />
                            <p className="text-sm font-black uppercase tracking-tight">Binary Assets</p>
                         </div>
                         <p className="text-xs font-medium text-muted-foreground leading-relaxed">Technical visuals supporting this block node. All assets are clinically validated and optimized upon propagation.</p>
                      </div>
                   </div>
                </TabsContent>

                <TabsContent value="seo" className="mt-0 space-y-12 animate-fade-in-up">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      <div className="space-y-8">
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Meta Title</Label>
                            <Input value={form.seo.title} onChange={e => setForm({...form, seo: { ...form.seo, title: e.target.value }})} />
                         </div>
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Meta Description</Label>
                            <Textarea value={form.seo.description} onChange={e => setForm({...form, seo: { ...form.seo, description: e.target.value }})} />
                         </div>
                         <div className="flex items-center justify-between p-6 bg-secondary/10 rounded-[2rem] border border-border/50">
                            <div className="space-y-1">
                               <p className="text-sm font-black uppercase tracking-widest">Visibility Registry</p>
                               <p className="text-[9px] font-medium text-muted-foreground uppercase">Enable node in global discovery mesh.</p>
                            </div>
                            <Switch checked={form.seo.robotsIndex} onCheckedChange={c => setForm({...form, seo: { ...form.seo, robotsIndex: c }})} />
                         </div>
                      </div>
                      <div className="space-y-8">
                         <MediaUploadNode 
                          path="seo.ogImage" 
                          label="OpenGraph Social Visual" 
                          description="Specific asset node for social media propagation (og:image)." 
                         />
                      </div>
                   </div>
                </TabsContent>
             </div>
          </Tabs>

          <DialogFooter className="p-8 md:p-10 border-t border-border/30 bg-secondary/5 shrink-0">
             <div className="flex justify-between items-center w-full">
                <div className="flex items-center gap-3 text-muted-foreground opacity-60">
                   <ShieldCheck className="w-4 h-4" />
                   <span className="text-[8px] font-black uppercase tracking-[0.4em]">Registry Handshake Active</span>
                </div>
                <div className="flex gap-4">
                   <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== null} className="px-10 h-14 rounded-2xl font-black uppercase text-[10px] tracking-widest border border-border/50">Abort</Button>
                   <Button onClick={handleSaveNode} disabled={isProcessing !== null || !form.title || !form.slug} className="px-16 shadow-2xl h-14 rounded-[2rem] font-black uppercase text-xs tracking-widest bg-primary text-white">
                      {isProcessing === 'save_node' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />} 
                      Stabilize Node
                   </Button>
                </div>
             </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
