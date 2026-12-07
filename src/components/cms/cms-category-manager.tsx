'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { 
  FileText as LucideFileText, 
  Plus as LucidePlus, 
  Search as LucideSearch, 
  Edit3 as LucideEdit3, 
  Layout as LucideLayout, 
  Zap as LucideZap, 
  Loader2 as LucideLoader2, 
  Globe as LucideGlobe, 
  Briefcase as LucideBriefcase, 
  FileCode as LucideFileCode, 
  Code as LucideCode, 
  Cpu as LucideCpu, 
  Lightbulb as LucideLightbulb, 
  Binary as LucideBinary, 
  Link as LucideLinkIcon, 
  Eye as LucideEye, 
  ImageIcon as LucideImageIcon, 
  Sparkles as LucideSparkles, 
  Save as LucideSave, 
  Rocket as LucideRocket, 
  BadgeCheck as LucideBadgeCheck, 
  X as LucideX, 
  RefreshCcw as LucideRefreshCcw, 
  Upload as LucideUpload, 
  Layers as LucideLayers, 
  Move as LucideMove, 
  Package as LucidePackageIcon, 
  ChevronRight as LucideChevronRight, 
  SearchCode as LucideSearchCode, 
  ShieldAlert as LucideShieldAlert, 
  ArrowRight as LucideArrowRight, 
  Terminal as LucideTerminal, 
  Database as LucideDatabase, 
  Smartphone as LucideSmartphone, 
  Trash2 as LucideTrash2, 
  CheckCircle2 as LucideCheckCircle2, 
  PlusCircle as LucidePlusCircle, 
  Star as LucideStar, 
  DollarSign as LucideDollarSign, 
  Share2 as LucideShare2, 
  Banknote as LucideBanknote, 
  Box as LucideBox, 
  LayoutTemplate as LucideLayoutTemplate, 
  Monitor as LucideMonitor, 
  LayoutDashboard as LucideLayoutDashboard, 
  AtSign as LucideAtSign, 
  AlertCircle as LucideAlertCircle, 
  RotateCcw as LucideRotateCcw, 
  Tags as LucideTagsIcon, 
  GraduationCap as LucideGraduationCap, 
  Paintbrush as LucidePaintbrush, 
  ArrowLeft as LucideArrowLeft, 
  Heart as LucideHeart, 
  Target as LucideTarget, 
  Trophy as LucideTrophy, 
  ShieldCheck as LucideShieldCheck, 
  Play as LucidePlay, 
  Users as LucideUsers, 
  Scale as LucideScale, 
  TrendingUp as LucideTrendingUp, 
  Headset as LucideHeadset, 
  Megaphone as LucideMegaphone, 
  Palette as LucidePalette, 
  History as LucideHistory, 
  Phone as LucidePhone, 
  ListTodo as LucideListTodo, 
  ExternalLink as LucideExternalLink, 
  Info as LucideInfo, 
  CreditCard as LucideCreditCard, 
  Type as LucideType, 
  Bold as LucideBold, 
  Italic as LucideItalic, 
  Underline as LucideUnderline, 
  List as LucideList, 
  AlignLeft as LucideAlignLeft, 
  AlignCenter as LucideAlignCenter, 
  AlignRight as LucideAlignRight, 
  Heading1 as LucideHeading1, 
  Heading2 as LucideHeading2, 
  Heading3 as LucideHeading3, 
  Undo2 as LucideUndo2, 
  Redo2 as LucideRedo2, 
  Table as LucideTableIcon, 
  MousePointer2 as LucideMousePointer2, 
  ListPlus as LucideListPlus, 
  HelpCircle as LucideHelpCircle, 
  Check as LucideCheck, 
  BarChart3 as LucideBarChart3, 
  Building2 as LucideBuilding2, 
  Lock as LucideLock, 
  BadgeAlert as LucideBadgeAlert, 
  ClipboardList as LucideClipboardList, 
  Mail as LucideMail, 
  ShoppingCart as LucideShoppingCart, 
  TriangleAlert as LucideTriangleAlert, 
  Cloud as LucideCloud, 
  LayoutGrid as LucideLayoutGrid, 
  Stethoscope as LucideStethoscope, 
  Home as LucideHome, 
  Factory as LucideFactory, 
  Bed as LucideBed, 
  Utensils as LucideUtensils, 
  Truck as LucideTruck, 
  Landmark as LucideLandmark, 
  Flower2 as LucideFlower2, 
  HeartPulse as LucideHeartPulse, 
  MessageSquare as LucideMessageSquare,
  Copy as LucideCopy, 
  SendHorizontal as LucideSendHorizontal, 
  EyeOff as LucideEyeOff, 
  Share as LucideShare,
  HelpCircle as LucideHelpCircle
} from 'lucide-react';
import Editor from 'react-simple-code-editor';
import Prism from 'prismjs';

// --- PRISM GLOBAL STABILIZATION ---
if (typeof window !== 'undefined') {
  window.Prism = window.Prism || Prism;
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
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { stabilizeManagedNode, purgeManagedNode, restoreManagedNode } from '@/app/actions/cms-management';
import { propagateMediaToRemote } from '@/app/actions/media-ops';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { optimizeImageToWebP } from '@/lib/image-optimization';
import type { ManagedContentNode, ManagedCategory, ManagedStatus, VacancyQuestion } from '@/types/domain';
import { where, orderBy, serverTimestamp, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/core/firebase/client';
import { Checkbox } from '@/components/ui/checkbox';

const SERVICE_ICONS = [
  { id: 'Globe', icon: LucideGlobe },
  { id: 'Smartphone', icon: LucideSmartphone },
  { id: 'BarChart3', icon: LucideBarChart3 },
  { id: 'Monitor', icon: LucideMonitor },
  { id: 'LayoutGrid', icon: LucideLayoutGrid },
  { id: 'Cloud', icon: LucideCloud },
  { id: 'ShoppingCart', icon: LucideShoppingCart },
  { id: 'Palette', icon: LucidePalette },
  { id: 'Search', icon: LucideSearch },
  { id: 'RefreshCcw', icon: LucideRefreshCcw },
  { id: 'ShieldCheck', icon: LucideShieldCheck },
  { id: 'Megaphone', icon: LucideMegaphone },
  { id: 'Cpu', icon: LucideCpu },
  { id: 'Layers', icon: LucideLayers },
  { id: 'MessageSquare', icon: LucideMessageSquare },
  { id: 'FileText', icon: LucideFileText },
  { id: 'Zap', icon: LucideZap },
  { id: 'Target', icon: LucideTarget },
  { id: 'Lightbulb', icon: LucideLightbulb }
];

const INDUSTRY_ICONS = [
  { id: 'Briefcase', icon: LucideBriefcase },
  { id: 'Building2', icon: LucideBuilding2 },
  { id: 'Stethoscope', icon: LucideStethoscope },
  { id: 'Home', icon: LucideHome },
  { id: 'ShoppingCart', icon: LucideShoppingCart },
  { id: 'Factory', icon: LucideFactory },
  { id: 'GraduationCap', icon: LucideGraduationCap },
  { id: 'Bed', icon: LucideBed },
  { id: 'Utensils', icon: LucideUtensils },
  { id: 'Truck', icon: LucideTruck },
  { id: 'Cpu', icon: LucideCpu },
  { id: 'Zap', icon: LucideZap },
  { id: 'ShieldCheck', icon: LucideShieldCheck },
  { id: 'HeartPulse', icon: LucideHeartPulse },
  { id: 'Scale', icon: LucideScale },
  { id: 'Landmark', icon: LucideLandmark },
  { id: 'Flower2', icon: LucideFlower2 }
];

const ICON_MAP: Record<string, any> = {
  ...Object.fromEntries(SERVICE_ICONS.map(i => [i.id, i.icon])),
  ...Object.fromEntries(INDUSTRY_ICONS.map(i => [i.id, i.icon])),
  Cpu: LucideCpu, 
  Layers: LucideLayers, 
  Database: LucideDatabase, 
  Briefcase: LucideBriefcase, 
  MessageSquare: LucideMessageSquare, 
  Layout: LucideLayout, 
  FileText: LucideFileText, 
  Zap: LucideZap, 
  ShieldCheck: LucideShieldCheck, 
  Target: LucideTarget, 
  Lightbulb: LucideLightbulb, 
  Rocket: LucideRocket, 
  MousePointer2: LucideMousePointer2, 
  Smartphone: LucideSmartphone, 
  List: LucideList, 
  Star: LucideStar, 
  Box: LucideBox, 
  ClipboardList: LucideClipboardList, 
  TargetIcon: LucideTarget, 
  PlusCircle: LucidePlusCircle, 
  Search: LucideSearch, 
  Headset: LucideHeadset, 
  Lock: LucideLock
};

const BLOG_CATEGORIES = [
  'Development',
  'Design',
  'Business',
  'Technology',
  'News'
];

interface CMSCategoryManagerProps {
  category: ManagedCategory | 'HERO';
}

export function CMSCategoryManager({ category: activeTab }: CMSCategoryManagerProps) {
  const { toast } = useToast();
  const { user } = useUser();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const router = useRouter();
  
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFormTab, setActiveFormTab] = useState('general');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedNode, setSelectedNode] = useState<ManagedContentNode | null>(null);
  const [showTrash, setShowTrash] = useState(false);

  const [uploadProgressMesh, setUploadProgressMesh] = useState<Record<string, number>>({});
  const [uploadErrors, setUploadErrors] = useState<Record<string, string>>({});
  const [localPreviewMesh, setLocalPreviewMesh] = useState<Record<string, string>>({});
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');

  const canManage = hasPermission(APN_PERMISSIONS.CMS_MANAGE);
  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');
  
  const [form, setForm] = useState<any>({
    title: '', slug: '', description: '', category: (activeTab === 'HERO' ? 'SYSTEM' : activeTab) as ManagedCategory,
    status: 'draft' as ManagedStatus, displayOrder: 0, icon: 'Zap', image: '', websiteUrl: '', isPublic: true,
    seo: { title: '', description: '', keywords: [] as string[], canonicalUrl: '', ogImage: '', robotsIndex: true }, 
    body: { html: '', css: '' }, 
    metadata: {
      tags: [], serviceCategoryId: '', packageCategoryIds: [], availableAddOnIds: [],
      addOnPriceOverrides: {} as Record<string, string | number>,
      basePrice: '', features: [], yearlyFeatures: [], billingAvailability: 'both',
      pricingMode: 'AUTO_CONVERSION', monthlyPrice: '', yearlyPrice: '',
      monthlyDiscount: '', yearlyDiscount: '', baseCurrency: 'USD',
      showInComparison: false, ctaText: 'Initialize Discovery',
      pageAssignment: 'NONE', blockType: 'HERO',
      onboardingKey: '', instructionalNarrative: '', isMandatory: true,
      projectType: '', projectFocus: '', liveUrl: '', tagline: '', tools: [], customTools: [],
      shortIntro: '', visitUrl: '', overview: '', challenge: '', solution: '', liveHtml: '',
      portfolioCategory: 'WEBSITE',
      blogCategory: 'News',
      faqCategoryId: '',
      keyFeatures: [], ctaHeading: '', ctaDesc: '', ctaButtonLabel: '', ctaUrl: '',
      backgroundConfig: {
        type: 'gradient',
        imageUrl: '',
        showDots: true,
        overlayOpacity: 0.4
      },
      portfolioHero: {
        badge: 'OUR PORTFOLIO',
        title: 'Finished Projects.<br/><span class="text-apn-cyan">Real Impact.</span>',
        subtitle: 'A gallery of successful projects and digital solutions built for our partners.'
      },
      team: '',
      workMode: 'REMOTE',
      location: 'Canada',
      employmentType: 'FULL_TIME',
      experienceLevel: '',
      deadline: '',
      questions: [] as VacancyQuestion[]
    }
  });

  const constraints = useMemo(() => [
    where('category', '==', activeTab === 'HERO' ? 'SYSTEM' : activeTab),
    where('isDeleted', '==', showTrash),
    orderBy('displayOrder', 'asc')
  ], [activeTab, showTrash]);

  const { data: catNodes, loading: loadingNodes, error: queryError } = useQueryMesh<ManagedContentNode>('managed_content', constraints, 500);
  
  const { data: serviceCategories } = useQueryMesh<any>('managed_content', [where('category', '==', 'SERVICE_CATEGORY'), where('isDeleted', '==', false)], 100);
  const { data: packageCategories } = useQueryMesh<any>('managed_content', [where('category', '==', 'PACKAGE_CATEGORY'), where('isDeleted', '==', false)], 100);
  const { data: technologies } = useQueryMesh<any>('managed_content', [where('category', '==', 'TECHNOLOGY'), where('isDeleted', '==', false)], 100);
  const { data: faqCategories } = useQueryMesh<any>('managed_content', [where('category', '==', 'FAQ_CATEGORY'), where('isDeleted', '==', false)], 100);
  const { data: addOns, loading: loadingAddOns } = useQueryMesh<any>('managed_content', [where('category', '==', 'ADDON'), where('isDeleted', '==', false)], 100, canManage);

  const handleTitleChange = (title: string) => {
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    setForm((prev: any) => ({ ...prev, title, slug: prev.slug === '' ? slug : prev.slug }));
  };

  const handleImageError = (path: string) => {
    setBrokenImages(prev => ({ ...prev, [path]: true }));
  };

  const handleAssetUpload = async (e: React.ChangeEvent<HTMLInputElement>, path: string) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    const previewUrl = URL.createObjectURL(file);
    setBrokenImages(prev => ({ ...prev, [path]: false }));
    setLocalPreviewMesh(prev => ({ ...prev, [path]: previewUrl }));

    setUploadProgressMesh(prev => ({ ...prev, [path]: 1 }));
    try {
      const optimizedBlob = await optimizeImageToWebP(file);
      const formData = new FormData();
      formData.append('file', new File([optimizedBlob], file.name, { type: 'image/webp' }));
      setUploadProgressMesh(prev => ({ ...prev, [path]: 50 }));
      
      const uploadCategory = (activeTab === 'SERVICE' ? 'SERVICE' : (activeTab === 'PORTFOLIO' ? 'PORTFOLIO' : (activeTab === 'INDUSTRY' ? 'INDUSTRY' : (activeTab === 'BLOG' ? 'BLOG' : 'MEDIA')))) as any;
      const result = await propagateMediaToRemote(formData, uploadCategory);
      
      if (result.success && result.url) {
        setUploadProgressMesh(prev => ({ ...prev, [path]: 0 }));
        
        if (path === 'image') setForm((prev: any) => ({ ...prev, image: result.url }));
        else if (path === 'background.image') setForm((prev: any) => ({ ...prev, metadata: { ...prev.metadata, backgroundConfig: { ...prev.metadata.backgroundConfig, imageUrl: result.url } } }));
        else if (path.startsWith('seo.')) setForm((prev: any) => ({ ...prev, seo: { ...prev.seo, [path.split('.')[1]]: result.url } }));
        
        if (selectedNode?.id && db) {
           const docRef = doc(db, 'managed_content', selectedNode.id);
           const updatePayload: any = {};
           if (path === 'image') updatePayload.image = result.url;
           else if (path === 'background.image') updatePayload['metadata.backgroundConfig.imageUrl'] = result.url;
           else if (path.startsWith('seo.')) updatePayload[`seo.${path.split('.')[1]}`] = result.url;
           updatePayload.updatedAt = serverTimestamp();
           await updateDoc(docRef, updatePayload);
        }

        setTimeout(() => {
          setLocalPreviewMesh(prev => {
              const next = { ...prev };
              delete next[path];
              return next;
          });
        }, 500);
        
        toast({ title: 'Media Stabilized', description: 'Asset propagated to remote storage.' });
      } else {
        throw new Error(result.error || 'Remote propagation refused.');
      }
    } catch (err: any) {
      setUploadErrors(prev => ({ ...prev, [path]: err.message }));
      setUploadProgressMesh(prev => ({ ...prev, [path]: 0 }));
      setLocalPreviewMesh(prev => {
          const next = { ...prev };
          delete next[path];
          return next;
      });
      toast({ variant: 'destructive', title: 'Upload Failed', description: err.message });
    }
  };

  const handleSaveNode = async () => {
    if (!user) return;
    setIsProcessing('save_node');
    try {
      const payload: any = {
        title: form.title,
        slug: form.slug,
        description: form.description || '',
        category: form.category,
        status: form.status,
        displayOrder: form.displayOrder || 0,
        icon: form.icon || 'Zap',
        image: form.image || '',
        websiteUrl: form.websiteUrl || '',
        isPublic: form.isPublic ?? true,
        seo: { ...form.seo },
        body: { ...form.body },
        metadata: { ...form.metadata }
      };
      const res = await stabilizeManagedNode({ ...payload, id: selectedNode?.id });
      if (res.success) { toast({ title: "Node Synchronized" }); setIsDialogOpen(false); }
    } finally { setIsProcessing(null); }
  };

  const handlePurge = async (id: string) => {
    if (!confirm('Execute soft delete? Node can be recovered from the Trash mesh.')) return;
    setIsProcessing(id);
    try {
      const res = await purgeManagedNode(id);
      if (res.success) toast({ title: "Node Moved to Trash" });
    } finally { setIsProcessing(null); }
  };

  const handleRestore = async (id: string) => {
    setIsProcessing(id);
    try {
      const res = await restoreManagedNode(id);
      if (res.success) toast({ title: "Node Restored to Registry" });
    } finally { setIsProcessing(null); }
  };

  const openNodeDialog = (node: any = null) => {
    setActiveFormTab('general');
    setLocalPreviewMesh({});
    setBrokenImages({});
    if (node) {
      setSelectedNode(node);
      setForm({ 
        title: node.title || '',
        slug: node.slug || '',
        description: node.description || '',
        category: node.category || (activeTab === 'HERO' ? 'SYSTEM' : activeTab),
        status: node.status || 'draft',
        displayOrder: node.displayOrder || 0,
        icon: node.icon || 'Zap',
        image: node.image || '',
        websiteUrl: node.websiteUrl || '',
        isPublic: node.isPublic ?? true,
        body: node.body || { html: '', css: '' }, 
        metadata: {
          tags: node.metadata?.tags || [],
          serviceCategoryId: node.metadata?.serviceCategoryId || '',
          packageCategoryIds: node.metadata?.packageCategoryIds || [],
          availableAddOnIds: node.metadata?.availableAddOnIds || [],
          addOnPriceOverrides: node.metadata?.addOnPriceOverrides || {},
          basePrice: node.metadata?.basePrice?.toString() || '',
          features: node.metadata?.features || [],
          yearlyFeatures: node.metadata?.yearlyFeatures || [],
          billingAvailability: node.metadata?.billingAvailability || 'both',
          pricingMode: node.metadata?.pricingMode || 'AUTO_CONVERSION',
          monthlyPrice: node.metadata?.monthlyPrice?.toString() || '',
          yearlyPrice: node.metadata?.yearlyPrice?.toString() || '',
          monthlyDiscount: node.metadata?.monthlyDiscount?.toString() || '',
          yearlyDiscount: node.metadata?.yearlyDiscount?.toString() || '',
          baseCurrency: node.metadata?.baseCurrency || 'USD',
          showInComparison: node.metadata?.showInComparison || false,
          ctaText: node.metadata?.ctaText || 'Initialize Discovery',
          pageAssignment: node.metadata?.pageAssignment || 'NONE',
          blockType: node.metadata?.blockType || 'HERO',
          onboardingKey: node.metadata?.onboardingKey || '',
          instructionalNarrative: node.metadata?.instructionalNarrative || '',
          isMandatory: node.metadata?.isMandatory ?? true,
          projectType: node.metadata?.projectType || '',
          projectFocus: node.metadata?.projectFocus || '',
          liveUrl: node.metadata?.liveUrl || '',
          tagline: node.metadata?.tagline || '',
          tools: node.metadata?.tools || [],
          customTools: node.metadata?.customTools || [],
          shortIntro: node.metadata?.shortIntro || '',
          visitUrl: node.metadata?.visitUrl || '',
          overview: node.metadata?.overview || '',
          challenge: node.metadata?.challenge || '',
          solution: node.metadata?.solution || '',
          liveHtml: node.metadata?.liveHtml || '',
          portfolioCategory: node.metadata?.portfolioCategory || 'WEBSITE',
          blogCategory: node.metadata?.blogCategory || 'News',
          faqCategoryId: node.metadata?.faqCategoryId || '',
          keyFeatures: node.metadata?.keyFeatures || [],
          ctaHeading: node.metadata?.ctaHeading || 'Have a similar project in mind?',
          ctaDesc: node.metadata?.ctaDesc || "Let's discuss your requirements and build a solution tailored to your needs.",
          ctaButtonLabel: node.metadata?.ctaButtonLabel || 'Contact Us',
          ctaUrl: node.metadata?.ctaUrl || '/bookings/new',
          backgroundConfig: node.metadata?.backgroundConfig || {
            type: 'gradient',
            imageUrl: '',
            showDots: true,
            overlayOpacity: 0.4
          },
          portfolioHero: node.metadata?.portfolioHero || {
            badge: 'OUR PORTFOLIO',
            title: 'Finished Projects.<br/><span class="text-apn-cyan">Real Impact.</span>',
            subtitle: 'A gallery of successful projects and digital solutions built for our partners.'
          },
          team: node.metadata?.team || '',
          workMode: node.metadata?.workMode || 'REMOTE',
          location: node.metadata?.location || 'Canada',
          employmentType: node.metadata?.employmentType || 'FULL_TIME',
          experienceLevel: node.metadata?.experienceLevel || '',
          deadline: node.metadata?.deadline || '',
          questions: node.metadata?.questions || []
        }, 
        seo: {
          title: node.seo?.title || '',
          description: node.seo?.description || '',
          keywords: node.seo?.keywords || [],
          canonicalUrl: node.seo?.canonicalUrl || '',
          ogImage: node.seo?.ogImage || '',
          robotsIndex: node.seo?.robotsIndex ?? true
        }
      });
    } else {
      setSelectedNode(null);
      setForm({
        title: '', slug: '', description: '', category: (activeTab === 'HERO' ? 'SYSTEM' : activeTab) as ManagedCategory,
        status: 'draft', displayOrder: 0, icon: 'Zap', image: '', isPublic: true,
        seo: { title: '', description: '', keywords: [], canonicalUrl: '', ogImage: '', robotsIndex: true },
        body: { html: '', css: '' },
        metadata: {
          tags: [], serviceCategoryId: '', packageCategoryIds: [], availableAddOnIds: [],
          addOnPriceOverrides: {}, basePrice: '', features: [], yearlyFeatures: [], billingAvailability: 'both',
          pricingMode: 'AUTO_CONVERSION', monthlyPrice: '', yearlyPrice: '',
          monthlyDiscount: '', yearlyDiscount: '', baseCurrency: 'USD',
          showInComparison: false, ctaText: 'Initialize Discovery',
          pageAssignment: 'NONE', blockType: 'HERO',
          onboardingKey: '', instructionalNarrative: '', isMandatory: true,
          projectType: '', projectFocus: '', liveUrl: '', tagline: '', tools: [], customTools: [],
          shortIntro: '', visitUrl: '', overview: '', challenge: '', solution: '', liveHtml: '',
          portfolioCategory: 'WEBSITE',
          blogCategory: 'News',
          faqCategoryId: '',
          keyFeatures: [], ctaHeading: '', ctaDesc: '', ctaButtonLabel: '', ctaUrl: '',
          backgroundConfig: {
            type: 'gradient',
            imageUrl: '',
            showDots: true,
            overlayOpacity: 0.4
          },
          portfolioHero: {
            badge: 'OUR PORTFOLIO',
            title: 'Finished Projects.<br/><span class="text-apn-cyan">Real Impact.</span>',
            subtitle: 'A gallery of successful projects and digital solutions built for our partners.'
          },
          team: '',
          workMode: 'REMOTE',
          location: 'Canada',
          employmentType: 'FULL_TIME',
          experienceLevel: '',
          deadline: '',
          questions: []
        }
      });
    }
    setIsDialogOpen(true);
  };

  const handleAddQuestion = () => {
    const newQuestion: VacancyQuestion = {
      id: Math.random().toString(36).substring(2, 9),
      label: '',
      type: 'SHORT_TEXT',
      required: true,
      helpText: '',
      options: []
    };
    setForm((prev: any) => ({
      ...prev,
      metadata: {
        ...prev.metadata,
        questions: [...(prev.metadata.questions || []), newQuestion]
      }
    }));
  };

  const updateQuestion = (idx: number, field: keyof VacancyQuestion, val: any) => {
    const qs = [...(form.metadata.questions || [])];
    qs[idx] = { ...qs[idx], [field]: val };
    setForm((prev: any) => ({
      ...prev,
      metadata: { ...prev.metadata, questions: qs }
    }));
  };

  const removeQuestion = (idx: number) => {
    const qs = [...(form.metadata.questions || [])];
    qs.splice(idx, 1);
    setForm((prev: any) => ({
      ...prev,
      metadata: { ...prev.metadata, questions: qs }
    }));
  };

  const updateFeature = (idx: number, val: string) => {
    const current = [...(form.metadata.features || [])];
    current[idx] = val;
    setForm({ ...form, metadata: { ...form.metadata, features: current } });
  };

  const removeFeature = (idx: number) => {
    const current = [...(form.metadata.features || [])];
    current.splice(idx, 1);
    setForm({ ...form, metadata: { ...form.metadata, features: current } });
  };

  const addFeature = () => {
    const current = [...(form.metadata.features || [])];
    setForm({ ...form, metadata: { ...form.metadata, features: [...current, ''] } });
  };

  const updateYearlyFeature = (idx: number, val: string) => {
    const current = [...(form.metadata.yearlyFeatures || [])];
    current[idx] = val;
    setForm({ ...form, metadata: { ...form.metadata, yearlyFeatures: current } });
  };

  const removeYearlyFeature = (idx: number) => {
    const current = [...(form.metadata.yearlyFeatures || [])];
    current.splice(idx, 1);
    setForm({ ...form, metadata: { ...form.metadata, yearlyFeatures: current } });
  };

  const addYearlyFeature = () => {
    const current = [...(form.metadata.yearlyFeatures || [])];
    setForm({ ...form, metadata: { ...form.metadata, yearlyFeatures: [...current, ''] } });
  };

  const updateKeyFeature = (idx: number, field: string, val: string) => {
    const current = [...(form.metadata.keyFeatures || [])];
    current[idx] = { ...current[idx], [field]: val };
    setForm({ ...form, metadata: { ...form.metadata, keyFeatures: current } });
  };

  const removeKeyFeature = (idx: number) => {
    const current = [...(form.metadata.keyFeatures || [])];
    current.splice(idx, 1);
    setForm({ ...form, metadata: { ...form.metadata, keyFeatures: current } });
  };

  const toggleAddOnLink = (id: string) => {
    const current = form.metadata.availableAddOnIds || [];
    const updated = current.includes(id) ? current.filter((aid: string) => aid !== id) : [...current, id];
    setForm({ ...form, metadata: { ...form.metadata, availableAddOnIds: updated } });
  };

  const updateAddOnOverridePrice = (id: string, price: string) => {
    const overrides = { ...(form.metadata.addOnPriceOverrides || {}) };
    if (price === '') delete overrides[id];
    else overrides[id] = price;
    setForm({ ...form, metadata: { ...form.metadata, addOnPriceOverrides: overrides } });
  };

  const updateCustomTool = (idx: number, val: string) => {
    const current = [...(form.metadata.customTools || [])];
    current[idx] = val;
    setForm({ ...form, metadata: { ...form.metadata, customTools: current } });
  };

  const removeCustomTool = (idx: number) => {
    const current = [...(form.metadata.customTools || [])];
    current.splice(idx, 1);
    setForm({ ...form, metadata: { ...form.metadata, customTools: current } });
  };

  const handleAddTag = (tag: string) => {
    if (!tag.trim()) return;
    const current = form.metadata.tags || [];
    if (current.includes(tag.trim().toUpperCase())) return;
    setForm({ ...form, metadata: { ...form.metadata, tags: [...current, tag.trim().toUpperCase()] } });
  };

  const removeTag = (tag: string) => {
    const current = form.metadata.tags || [];
    setForm({ ...form, metadata: { ...form.metadata, tags: current.filter((t: string) => t !== tag) } });
  };

  const toggleTool = (techId: string) => {
    const current = form.metadata.tools || [];
    const updated = current.includes(techId) ? current.filter(id => id !== techId) : [...current, techId];
    setForm({ ...form, metadata: { ...form.metadata, tools: updated } });
  };

  const filteredNodes = useMemo(() => {
    return catNodes.filter(n => n.title.toLowerCase().includes(searchQuery.toLowerCase()) || n.slug.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [catNodes, searchQuery]);

  const isPageCategory = ['ABOUT', 'TEAM', 'SERVICES_PAGE', 'INDUSTRIES_PAGE', 'PRICING_PAGE', 'PORTFOLIO_PAGE', 'CUSTOM'].includes(activeTab === 'HERO' ? 'SYSTEM' : activeTab);

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            {(activeTab as string).replace(/_/g, ' ')}
          </h1>
        </div>
        <div className="flex gap-4">
           <div className="flex items-center gap-3 bg-secondary/20 px-4 py-2 rounded-2xl border border-border/50">
              <Label htmlFor="trash-toggle" className="text-[10px] font-black uppercase tracking-widest opacity-60">Show Trash</Label>
              <Switch id="trash-toggle" checked={showTrash} onCheckedChange={setShowTrash} />
           </div>
           {!(activeTab as string).includes('_PAGE') && !showTrash && (
             <Button onClick={() => openNodeDialog()} className="h-14 px-10 rounded-[2rem] shadow-2xl bg-primary text-white font-black uppercase text-xs tracking-widest gap-2">
               <LucidePlus className="w-5 h-5" /> Initialize Node
             </Button>
           )}
        </div>
      </div>

      <div className="relative w-full max-w-lg mb-8">
        <LucideSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Query registry..." className="pl-12 h-12 rounded-2xl" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
      </div>

      {queryError ? (
        <div className="p-12 text-center glass-card border-destructive/20 bg-destructive/5 rounded-[3rem] shadow-2xl space-y-4">
           <LucideAlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
           <div className="space-y-2"><p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Synchronization Failure</p></div>
           <Button variant="outline" className="mt-10 rounded-2xl h-12 px-10 gap-2 font-black uppercase text-xs border-destructive/20 text-destructive hover:bg-destructive/5 shadow-xl transition-all" onClick={() => window.location.reload()}><LucideRotateCcw className="w-4 h-4" /> Retry Handshake</Button>
        </div>
      ) : (
        <Card className="border-none glass-card overflow-hidden shadow-2xl">
          <Table>
            <TableHeader><TableRow><TableHead>Identity Node</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {loadingNodes ? (
                <TableRow><TableCell colSpan={3} className="text-center p-12"><LucideLoader2 className="animate-spin text-primary mx-auto" /></TableCell></TableRow>
              ) : filteredNodes.length === 0 ? (
                <TableRow><TableCell colSpan={3} className="text-center p-24 text-muted-foreground opacity-40 uppercase font-black text-xs">Registry Quiescent</TableCell></TableRow>
              ) : (
                filteredNodes.map(n => {
                  const IconComp = ICON_MAP[n.icon || 'Zap'] || LucideZap;
                  return (
                    <TableRow key={n.id}>
                      <TableCell><div className="flex items-center gap-4"><div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center border border-primary/10"><IconComp className="w-5 h-5 text-primary" /></div><div><p className="font-bold">{n.title}</p><p className="text-[10px] font-mono opacity-60 uppercase">{n.slug}</p></div></div></TableCell>
                      <TableCell><StatusIndicator status={n.status} label={n.status} /></TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                           {!showTrash ? (
                             <>
                                <Link href={`/dashboard/cms/editor/${n.id}`}>
                                   <Button variant="ghost" size="icon" className="rounded-xl" title="Open Architect Editor"><LucideTerminal className="w-4 h-4" /></Button>
                                </Link>
                                <Button variant="ghost" size="icon" onClick={() => openNodeDialog(n)} className="rounded-xl"><LucideEdit3 className="w-4 h-4" /></Button>
                                <Button variant="ghost" size="icon" onClick={() => handlePurge(n.id)} className="text-destructive rounded-xl" disabled={isProcessing === n.id}>{isProcessing === n.id ? <LucideLoader2 className="animate-spin w-4 h-4" /> : <LucideTrash2 className="w-4 h-4" />}</Button>
                             </>
                           ) : (
                             <Button variant="outline" size="sm" onClick={() => handleRestore(n.id)} disabled={isProcessing === n.id} className="rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest text-green-600 border-green-500/20 hover:bg-green-500/5">
                                {isProcessing === n.id ? <LucideLoader2 className="animate-spin w-3.5 h-3.5" /> : <LucideUndo2 className="w-3.5 h-3.5" />} Restore
                             </Button>
                           )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </Card>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-6xl rounded-[3rem] p-0 overflow-hidden h-[90vh] flex flex-col">
          <header className="p-8 md:p-12 border-b border-border/30 bg-secondary/5 flex justify-between items-center shrink-0">
            <div className="space-y-1"><Badge variant="outline" className="uppercase font-black text-primary border-primary/20">{(form.category as string)}</Badge><DialogTitle className="text-3xl font-black uppercase">{form.title || 'New Node'}</DialogTitle></div>
            <Button variant="ghost" size="icon" onClick={() => setIsDialogOpen(false)}><LucideX className="w-6 h-6" /></Button>
          </header>
          
          <Tabs value={activeFormTab} onValueChange={setActiveFormTab} className="flex-1 flex flex-col overflow-hidden">
            <TabsList className="bg-background/50 border-b border-border/10 rounded-none h-14 px-8 gap-8 shrink-0">
              <TabsTrigger value="general" className="font-black uppercase text-[10px] h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">General</TabsTrigger>
              {form.category === 'VACANCY' && (
                <TabsTrigger value="vacancy" className="font-black uppercase text-[10px] h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Career Parameters</TabsTrigger>
              )}
              {form.category === 'PORTFOLIO' && (
                <>
                  <TabsTrigger value="narrative" className="font-black uppercase text-[10px] h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Narrative</TabsTrigger>
                  <TabsTrigger value="features" className="font-black uppercase text-[10px] h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Key Features</TabsTrigger>
                </>
              )}
              {form.category === 'PACKAGES' && (
                <TabsTrigger value="pricing" className="font-black uppercase text-[10px] h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Pricing & Linkage</TabsTrigger>
              )}
              {isPageCategory && (
                <>
                  <TabsTrigger value="hero" className="font-black uppercase text-[10px] h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Hero & Strategy</TabsTrigger>
                  <TabsTrigger value="background" className="font-black uppercase text-[10px] h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Background</TabsTrigger>
                </>
              )}
              <TabsTrigger value="content" className="font-black uppercase text-[10px] h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Content</TabsTrigger>
              <TabsTrigger value="seo" className="font-black uppercase text-[10px] h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">SEO</TabsTrigger>
              <TabsTrigger value="preview" className="font-black uppercase text-[10px] h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Preview</TabsTrigger>
            </TabsList>

            <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
              <TabsContent value="general" className="space-y-8 mt-0 animate-fade-in-up">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Title</Label><Input value={form.title || ''} onChange={e => handleTitleChange(e.target.value)} /></div>
                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Slug</Label><Input value={form.slug || ''} onChange={e => setForm({...form, slug: e.target.value})} className="font-mono text-xs" /></div>
                </div>
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Short Description / Summary</Label><Textarea value={form.description || ''} onChange={e => setForm({...form, description: e.target.value})} className="min-h-[80px]" /></div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Visual Node (Asset)</Label>
                    <div className="flex items-center gap-6 p-6 bg-secondary/5 rounded-[2.5rem] border border-border/50">
                        <div className="relative w-24 h-24 bg-background rounded-2xl border-2 border-border/50 overflow-hidden shadow-inner flex items-center justify-center">
                          {((localPreviewMesh['image'] || form.image) && !brokenImages['image']) ? (
                            <img 
                              src={normalizeStorageUrl(localPreviewMesh['image'] || form.image)} 
                              alt="" 
                              className="w-full h-full object-cover" 
                              onError={() => handleImageError('image')}
                            />
                          ) : (
                            <LucideImageIcon className="w-8 h-8 text-muted-foreground/20" />
                          )}
                          {uploadProgressMesh['image'] > 0 && (
                            <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2">
                              <LucideLoader2 className="w-5 h-5 animate-spin text-primary" />
                              <span className="text-[8px] font-black">{Math.round(uploadProgressMesh['image'])}%</span>
                            </div>
                          )}
                        </div>
                        <div className="flex-1 space-y-4">
                          <Button variant="outline" size="sm" onClick={() => document.getElementById('asset-upload')?.click()} className="rounded-xl h-10 px-4 text-[9px] font-black uppercase tracking-widest gap-2">
                            <LucideUpload className="w-3.5 h-3.5" /> Upload Asset
                          </Button>
                          <input id="asset-upload" type="file" className="hidden" accept="image/*" onChange={e => handleAssetUpload(e, 'image')} />
                        </div>
                    </div>
                  </div>
                  <div className="space-y-6">
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Registry Status</Label><Select value={form.status || 'draft'} onValueChange={(v: any) => setForm({...form, status: v})}><SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="draft">DRAFT</SelectItem><SelectItem value="published">PUBLISHED</SelectItem><SelectItem value="archived">ARCHIVED</SelectItem></SelectContent></Select></div>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Display Order</Label><Input type="number" value={form.displayOrder || 0} onChange={e => setForm({...form, displayOrder: parseInt(e.target.value) || 0})} /></div>
                  </div>
                </div>
              </TabsContent>

              {form.category === 'VACANCY' && (
                <TabsContent value="vacancy" className="space-y-10 mt-0 animate-fade-in-up">
                  <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/10 space-y-10">
                    <h3 className="text-2xl font-black uppercase tracking-tight flex items-center gap-3"><LucideBriefcase className="w-6 h-6 text-primary" /> Career Logistics</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Team / Department</Label>
                          <Input placeholder="e.g. Engineering" value={form.metadata.team || ''} onChange={e => setForm({...form, metadata: {...form.metadata, team: e.target.value}})} />
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Geographic Node (Location)</Label>
                          <Input placeholder="e.g. Toronto, Canada" value={form.metadata.location || ''} onChange={e => setForm({...form, metadata: {...form.metadata, location: e.target.value}})} />
                       </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Work Mesh (Mode)</Label>
                          <Select value={form.metadata.workMode} onValueChange={v => setForm({...form, metadata: {...form.metadata, workMode: v}})}>
                             <SelectTrigger className="h-11 rounded-xl bg-background"><SelectValue /></SelectTrigger>
                             <SelectContent className="rounded-xl">
                                <SelectItem value="REMOTE">REMOTE NODE</SelectItem>
                                <SelectItem value="HYBRID">HYBRID MESH</SelectItem>
                                <SelectItem value="IN_PERSON">IN-PERSON PORTAL</SelectItem>
                             </SelectContent>
                          </Select>
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Employment Type</Label>
                          <Select value={form.metadata.employmentType} onValueChange={v => setForm({...form, metadata: {...form.metadata, employmentType: v}})}>
                             <SelectTrigger className="h-11 rounded-xl bg-background"><SelectValue /></SelectTrigger>
                             <SelectContent className="rounded-xl">
                                <SelectItem value="FULL_TIME">FULL TIME</SelectItem>
                                <SelectItem value="PART_TIME">PART TIME</SelectItem>
                                <SelectItem value="CONTRACT">CONTRACT</SelectItem>
                                <SelectItem value="INTERN">INTERNSHIP</SelectItem>
                             </SelectContent>
                          </Select>
                       </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Experience Expectations</Label>
                          <Input placeholder="e.g. 5+ Years Senior" value={form.metadata.experienceLevel || ''} onChange={e => setForm({...form, metadata: {...form.metadata, experienceLevel: e.target.value}})} />
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Application Terminus (Deadline)</Label>
                          <Input type="date" value={form.metadata.deadline || ''} onChange={e => setForm({...form, metadata: {...form.metadata, deadline: e.target.value}})} />
                       </div>
                    </div>

                    <div className="space-y-6 pt-6 border-t border-border/10">
                       <div className="flex justify-between items-center">
                          <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2"><LucidePlusCircle className="w-4 h-4" /> Custom Role Questions</h4>
                          <Button variant="ghost" size="sm" onClick={handleAddQuestion} className="text-[9px] font-black uppercase tracking-widest gap-2">
                             <LucidePlusCircle className="w-4 h-4" /> Add Question
                          </Button>
                       </div>
                       <div className="grid grid-cols-1 gap-4">
                          {(form.metadata.questions || []).map((q: VacancyQuestion, idx: number) => (
                             <Card key={q.id} className="p-6 bg-secondary/5 border-border/50 relative group">
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                                   <div className="md:col-span-11 space-y-4">
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                         <div className="space-y-1">
                                            <Label className="text-[8px] font-black uppercase opacity-40">Label / Prompt</Label>
                                            <Input value={q.label} onChange={e => updateQuestion(idx, 'label', e.target.value)} className="h-10 text-xs bg-background" />
                                         </div>
                                         <div className="space-y-1">
                                            <Label className="text-[8px] font-black uppercase opacity-40">Response Protocol (Type)</Label>
                                            <Select value={q.type} onValueChange={v => updateQuestion(idx, 'type', v)}>
                                               <SelectTrigger className="h-10 rounded-lg bg-background text-[10px] font-bold"><SelectValue /></SelectTrigger>
                                               <SelectContent className="rounded-xl">
                                                  <SelectItem value="SHORT_TEXT">Short Text</SelectItem>
                                                  <SelectItem value="LONG_TEXT">Long Text</SelectItem>
                                                  <SelectItem value="SINGLE_CHOICE">Single Choice</SelectItem>
                                                  <SelectItem value="MULTIPLE_CHOICE">Multiple Choice</SelectItem>
                                                  <SelectItem value="FILE_LINK">File / Link Node</SelectItem>
                                               </SelectContent>
                                            </Select>
                                         </div>
                                      </div>
                                      <div className="space-y-1">
                                         <Label className="text-[8px] font-black uppercase opacity-40">Help Narrative (Explanation)</Label>
                                         <Input value={q.helpText || ''} onChange={e => updateQuestion(idx, 'helpText', e.target.value)} className="h-10 text-xs bg-background" placeholder="Describe requirements for this field..." />
                                      </div>
                                      {(q.type === 'SINGLE_CHOICE' || q.type === 'MULTIPLE_CHOICE') && (
                                         <div className="space-y-1">
                                            <Label className="text-[8px] font-black uppercase opacity-40">Options (Comma separated)</Label>
                                            <Input value={q.options?.join(', ') || ''} onChange={e => updateQuestion(idx, 'options', e.target.value.split(',').map(s => s.trim()))} className="h-10 text-xs bg-background" />
                                         </div>
                                      )}
                                      <div className="flex items-center gap-2 pt-2">
                                         <Checkbox id={`req-${q.id}`} checked={q.required} onCheckedChange={c => updateQuestion(idx, 'required', !!c)} />
                                         <Label htmlFor={`req-${q.id}`} className="text-[8px] font-black uppercase cursor-pointer">Mandatory Response</Label>
                                      </div>
                                   </div>
                                   <div className="md:col-span-1 flex justify-end">
                                      <Button variant="ghost" size="icon" onClick={() => removeQuestion(idx)} className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100 transition-all"><LucideX className="w-4 h-4" /></Button>
                                   </div>
                                </div>
                             </Card>
                          ))}
                       </div>
                    </div>
                  </div>
                </TabsContent>
              )}

              {form.category === 'PACKAGES' && (
                <TabsContent value="pricing" className="space-y-10 mt-0 animate-fade-in-up">
                  <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/10 space-y-10">
                    <div className="flex justify-between items-center">
                       <h3 className="text-2xl font-black uppercase tracking-tight flex items-center gap-3"><LucideBanknote className="w-6 h-6 text-primary" /> Capital & Linkage</h3>
                       <div className="flex items-center gap-3 bg-secondary/10 px-4 py-2 rounded-xl border border-border/50">
                          <Label htmlFor="popular-toggle" className="text-[10px] font-black uppercase">Most Popular</Label>
                          <Switch id="popular-toggle" checked={form.metadata.isPopular} onCheckedChange={c => setForm({...form, metadata: {...form.metadata, isPopular: c}})} />
                       </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Monthly Price</Label>
                          <Input type="number" placeholder="0.00" value={form.metadata.monthlyPrice || ''} onChange={e => setForm({...form, metadata: {...form.metadata, monthlyPrice: e.target.value}})} className="h-12 rounded-xl font-bold" />
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Yearly Price</Label>
                          <Input type="number" placeholder="0.00" value={form.metadata.yearlyPrice || ''} onChange={e => setForm({...form, metadata: {...form.metadata, yearlyPrice: e.target.value}})} className="h-12 rounded-xl font-bold" />
                       </div>
                    </div>

                    <div className="space-y-6 pt-6 border-t border-border/10">
                       <h4 className="text-[11px] font-black uppercase tracking-[0.25em] text-primary flex items-center gap-2"><LucidePlusCircle className="w-4 h-4" /> Compatible Add-Ons & Dedicated Prices</h4>
                       <div className="grid grid-cols-1 gap-4 p-4 bg-background/50 rounded-2xl border border-border/50 min-h-[100px] flex flex-col justify-center">
                          {loadingAddOns ? (
                             <div className="flex items-center justify-center p-8 gap-3">
                                <LucideLoader2 className="w-5 h-5 animate-spin text-primary" />
                                <span className="text-[10px] font-black uppercase tracking-widest opacity-40">Syncing Add-On Registry...</span>
                             </div>
                          ) : addOns.length === 0 ? (
                             <div className="flex flex-col items-center justify-center p-8 text-center space-y-4">
                                <LucideAlertCircle className="w-8 h-8 text-muted-foreground opacity-20" />
                                <div className="space-y-1">
                                   <p className="text-[10px] font-black uppercase tracking-widest opacity-40">No Add-Ons Resolved</p>
                                   <p className="text-[9px] font-medium text-muted-foreground uppercase leading-relaxed max-w-[200px] mx-auto">
                                      Initialize nodes in the Technical Add-Ons registry to link them here.
                                   </p>
                                </div>
                                <Link href="/dashboard/cms/add-ons">
                                   <Button variant="outline" size="sm" className="h-9 px-6 rounded-xl text-[9px] font-black uppercase border-primary/20 text-primary">
                                      Manage Add-On Registry
                                   </Button>
                                </Link>
                             </div>
                          ) : (
                             <div className="space-y-3">
                                {addOns.map((addon: any) => {
                                   const isSelected = form.metadata.availableAddOnIds?.includes(addon.id);
                                   const overridePrice = form.metadata.addOnPriceOverrides?.[addon.id] || '';
                                   const Icon = ICON_MAP[addon.icon] || LucidePlusCircle;
                                   
                                   return (
                                     <div 
                                       key={addon.id} 
                                       className={cn(
                                         "p-4 rounded-xl border transition-all flex items-center justify-between gap-6 group",
                                         isSelected ? "bg-primary/5 border-primary shadow-sm" : "bg-transparent border-transparent opacity-60 grayscale hover:opacity-100 hover:border-border/50"
                                       )}
                                     >
                                        <div 
                                         className="flex items-center gap-4 cursor-pointer flex-1 min-w-0"
                                         onClick={() => toggleAddOnLink(addon.id)}
                                        >
                                           <Checkbox checked={isSelected} onCheckedChange={() => toggleAddOnLink(addon.id)} />
                                           <div className="w-9 h-9 rounded-lg bg-background border border-border/50 flex items-center justify-center shrink-0">
                                              <Icon className="w-4 h-4 text-primary/60" />
                                           </div>
                                           <div className="min-w-0">
                                              <p className="text-xs font-black uppercase truncate group-hover:text-primary transition-colors">{addon.title}</p>
                                              <p className="text-[9px] font-bold text-muted-foreground uppercase">Base: ${addon.metadata?.basePrice || '0'}</p>
                                           </div>
                                        </div>

                                        {isSelected ? (
                                          <div className="flex items-center gap-3 animate-fade-in-up">
                                             <div className="h-8 w-px bg-border/40 mx-2" />
                                             <div className="flex flex-col items-end">
                                                <Label className="text-[8px] font-black uppercase opacity-40 mb-1">Dedicated Price</Label>
                                                <div className="relative w-28">
                                                   <LucideDollarSign className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
                                                   <Input 
                                                     placeholder={addon.metadata?.basePrice?.toString()} 
                                                     value={overridePrice}
                                                     onChange={e => updateAddOnOverridePrice(addon.id, e.target.value)}
                                                     className="h-9 pl-7 text-[10px] font-bold rounded-lg bg-background border-primary/20 focus:border-primary"
                                                   />
                                                </div>
                                             </div>
                                          </div>
                                        ) : (
                                          <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); toggleAddOnLink(addon.id); }} className="h-8 px-4 rounded-lg text-[9px] font-black uppercase tracking-tighter opacity-0 group-hover:opacity-100">
                                             Link Node
                                          </Button>
                                        )}
                                     </div>
                                   );
                                })}
                             </div>
                          )}
                       </div>
                    </div>

                    <div className="space-y-6 pt-6 border-t border-border/10">
                       <div className="flex justify-between items-center"><h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Monthly Feature Ledger</h4><Button variant="ghost" size="sm" onClick={addFeature} className="text-[9px] font-black uppercase gap-1.5 h-8"><LucidePlusCircle className="w-3 h-3" /> Add Node</Button></div>
                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {(form.metadata.features || []).map((feat: string, idx: number) => (
                             <div key={idx} className="flex items-center gap-2 group animate-fade-in-up">
                                <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center text-green-600 shrink-0"><LucideCheck className="w-4 h-4" /></div>
                                <Input value={feat} onChange={e => updateFeature(idx, e.target.value)} className="h-10 text-xs" />
                                <Button variant="ghost" size="icon" onClick={() => removeFeature(idx)} className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100"><LucideX className="w-4 h-4" /></Button>
                             </div>
                          ))}
                       </div>
                    </div>

                    <div className="space-y-6 pt-10 border-t border-border/10">
                       <div className="flex justify-between items-center">
                          <h4 className="text-[11px] font-black uppercase tracking-[0.25em] text-accent">Yearly Feature Ledger</h4>
                          <Button variant="ghost" size="sm" onClick={addYearlyFeature} className="text-[9px] font-black uppercase gap-1.5 h-8">
                             <LucidePlusCircle className="w-3 h-3" /> Add Yearly Node
                          </Button>
                       </div>
                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {(form.metadata.yearlyFeatures || []).map((feat: string, idx: number) => (
                             <div key={idx} className="flex items-center gap-2 group animate-fade-in-up">
                                <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-600 shrink-0"><LucideCheck className="w-4 h-4" /></div>
                                <Input value={feat} onChange={e => updateYearlyFeature(idx, e.target.value)} className="h-10 text-xs" />
                                <Button variant="ghost" size="icon" onClick={() => removeYearlyFeature(idx)} className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100"><LucideX className="w-4 h-4" /></Button>
                             </div>
                          ))}
                       </div>
                    </div>
                  </div>
                </TabsContent>
              )}

              {form.category === 'PORTFOLIO' && (
                <>
                  <TabsContent value="narrative" className="space-y-10 mt-0 animate-fade-in-up">
                    <div className="space-y-6">
                       <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Short Introduction</Label><Textarea placeholder="A brief one-sentence intro..." value={form.metadata.shortIntro || ''} onChange={e => setForm({...form, metadata: {...form.metadata, shortIntro: e.target.value}})} className="min-h-[80px]" /></div>
                       <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Detailed Project Overview</Label><Textarea placeholder="The complete narrative hub for the project..." value={form.metadata.overview || ''} onChange={e => setForm({...form, metadata: {...form.metadata, overview: e.target.value}})} className="min-h-[150px]" /></div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-border/10">
                       <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">The Challenge</Label><Textarea placeholder="Describe the problem mesh..." value={form.metadata.challenge || ''} onChange={e => setForm({...form, metadata: {...form.metadata, challenge: e.target.value}})} className="min-h-[120px]" /></div>
                       <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">The Solution</Label><Textarea placeholder="Describe the technical protocol delivered..." value={form.metadata.solution || ''} onChange={e => setForm({...form, metadata: {...form.metadata, solution: e.target.value}})} className="min-h-[120px]" /></div>
                    </div>
                  </TabsContent>
                  <TabsContent value="features" className="space-y-10 mt-0 animate-fade-in-up">
                    <div className="flex justify-between items-center"><h3 className="text-2xl font-black uppercase tracking-tight">Key Features Registry</h3><Button variant="outline" size="sm" onClick={() => setForm({...form, metadata: {...form.metadata, keyFeatures: [...(form.metadata.keyFeatures || []), { title: '', desc: '', icon: 'Zap' }]}})} className="rounded-xl gap-2 font-black uppercase text-[10px] h-10 shadow-lg"><LucidePlusCircle className="w-4 h-4" /> Add Feature Node</Button></div>
                    <div className="grid grid-cols-1 gap-6">{(form.metadata.keyFeatures || []).map((feat: any, idx: number) => (<Card key={idx} className="p-8 bg-secondary/5 border-border/50 relative overflow-visible group"><div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start"><div className="md:col-span-1"><Label className="text-[8px] font-black uppercase opacity-40 block mb-2 text-center">Icon</Label><Select value={feat.icon || 'Zap'} onValueChange={v => updateKeyFeature(idx, 'icon', v)}><SelectTrigger className="h-12 w-12 rounded-xl p-0 flex items-center justify-center bg-background"><SelectValue /></SelectTrigger><SelectContent className="rounded-xl max-h-64">{Object.entries(ICON_MAP).map(([name, Icon]) => (<SelectItem key={name} value={name} className="p-2"><Icon className="w-4 h-4" /></SelectItem>))}</SelectContent></Select></div><div className="md:col-span-11 space-y-6"><div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60">Title</Label><Input value={feat.title || ''} onChange={e => updateKeyFeature(idx, 'title', e.target.value)} className="h-11 rounded-xl bg-background" /></div><div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60">Narrative Description</Label><Textarea value={feat.desc || ''} onChange={e => updateKeyFeature(idx, 'desc', e.target.value)} className="min-h-[80px] rounded-xl bg-background" /></div></div></div><Button variant="ghost" size="icon" onClick={() => removeKeyFeature(idx)} className="absolute -top-3 -right-3 h-8 w-8 rounded-full bg-background border border-border shadow-lg text-destructive opacity-0 group-hover:opacity-100 transition-all"><LucideX className="w-4 h-4" /></Button></Card>))}</div>
                  </TabsContent>
                </>
              )}

              {isPageCategory && (
                <>
                  <TabsContent value="hero" className="space-y-8 mt-0 animate-fade-in-up">
                    <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/10 space-y-8">
                      <h3 className="text-2xl font-black uppercase tracking-tight flex items-center gap-3"><LucideLayoutDashboard className="w-6 h-6 text-primary" /> Hero Configuration</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Badge Text</Label>
                           <Input placeholder="e.g. OUR PORTFOLIO" value={form.metadata.portfolioHero?.badge || ''} onChange={e => setForm({...form, metadata: {...form.metadata, portfolioHero: {...form.metadata.portfolioHero, badge: e.target.value}}})} />
                        </div>
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Hero Title (HTML Supported)</Label>
                           <Input placeholder="e.g. Finished Projects." value={form.metadata.portfolioHero?.title || ''} onChange={e => setForm({...form, metadata: {...form.metadata, portfolioHero: {...form.metadata.portfolioHero, title: e.target.value}}})} />
                        </div>
                        <div className="space-y-2 col-span-full">
                           <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Subtitle Narrative</Label>
                           <Textarea value={form.metadata.portfolioHero?.subtitle || ''} onChange={e => setForm({...form, metadata: {...form.metadata, portfolioHero: {...form.metadata.portfolioHero, subtitle: e.target.value}}})} />
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                  <TabsContent value="background" className="space-y-10 mt-0 animate-fade-in-up">
                    <div className="space-y-8">
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div className="space-y-2"><h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><LucideMonitor className="w-6 h-6 text-primary" /> Page Atmosphere</h3><p className="text-sm font-medium text-muted-foreground">Define the base visual protocol for this discovery node.</p></div>
                        <div className="flex bg-secondary/10 p-1.5 rounded-2xl border border-border/50"><Button variant="ghost" onClick={() => setForm({...form, metadata: {...form.metadata, backgroundConfig: {...form.metadata.backgroundConfig, type: 'gradient'}}})} className={cn("rounded-xl h-10 px-6 font-black uppercase text-[10px]", form.metadata.backgroundConfig.type === 'gradient' ? "bg-background text-primary shadow-lg" : "text-muted-foreground")}><LucideZap className="w-3.5 h-3.5 mr-2" /> Gradient</Button><Button variant="ghost" onClick={() => setForm({...form, metadata: {...form.metadata, backgroundConfig: {...form.metadata.backgroundConfig, type: 'image'}}})} className={cn("rounded-xl h-10 px-6 font-black uppercase text-[10px]", form.metadata.backgroundConfig.type === 'image' ? "bg-background text-primary shadow-lg" : "text-muted-foreground")}><LucideImageIcon className="w-3.5 h-3.5 mr-2" /> Image</Button></div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        <div className="space-y-8">
                          {form.metadata.backgroundConfig.type === 'image' && (
                            <div className="space-y-4 animate-fade-in-up">
                              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Remote Background Visual</Label>
                              <div className="flex items-center gap-6 p-6 bg-secondary/5 rounded-[2.5rem] border border-border/50">
                                <div className="relative w-24 h-24 bg-background rounded-full border-2 border-border/50 overflow-hidden shadow-inner flex items-center justify-center">
                                  {((localPreviewMesh['background.image'] || form.metadata.backgroundConfig.imageUrl) && !brokenImages['background.image']) ? (
                                    <img 
                                      src={normalizeStorageUrl(localPreviewMesh['background.image'] || form.metadata.backgroundConfig.imageUrl)} 
                                      alt="" 
                                      className="w-full h-full object-cover" 
                                      onError={() => handleImageError('background.image')}
                                    />
                                  ) : (
                                    <LucideImageIcon className="w-8 h-8 text-muted-foreground/20" />
                                  )}
                                  {uploadProgressMesh['background.image'] > 0 && (
                                    <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2">
                                      <LucideLoader2 className="w-5 h-5 animate-spin text-primary" />
                                    </div>
                                  )}
                                </div>
                                <div className="flex-1 space-y-4">
                                  <Button variant="outline" size="sm" onClick={() => document.getElementById('bg-asset-upload')?.click()} className="rounded-xl h-10 px-4 text-[9px] font-black uppercase tracking-widest gap-2">
                                    <LucideUpload className="w-3.5 h-3.5" /> Select Image
                                  </Button>
                                  <input id="bg-asset-upload" type="file" className="hidden" accept="image/*" onChange={e => handleAssetUpload(e, 'background.image')} />
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                </>
              )}

              <TabsContent value="content" className="h-full mt-0 animate-fade-in-up">
                <div className="flex flex-col h-full border-2 rounded-[2.5rem] overflow-hidden bg-gray-950">
                  <header className="p-4 bg-white/5 border-b border-white/10 flex justify-between items-center shrink-0">
                    <span className="text-[10px] font-black uppercase text-white/40">Technical Payload Mesh (Base)</span>
                  </header>
                  <div className="flex-1 overflow-y-auto p-8">
                    <Editor 
                      value={form.body.html || ''} 
                      onValueChange={code => setForm({...form, body: {...form.body, html: code}})} 
                      highlight={code => Prism.highlight(code, Prism.languages.markup, 'markup')} 
                      padding={0} 
                      className="font-mono text-sm text-gray-300 h-full" 
                      textareaClassName="focus:outline-none" 
                      style={{ fontFamily: '"Source Code Pro", "Fira code", "Fira Mono", monospace', minHeight: '100%' }} 
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="seo" className="space-y-12 mt-0 animate-fade-in-up">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div className="space-y-6">
                    <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-3">
                       <LucideSearchCode className="w-5 h-5 text-primary" /> Meta Registry
                    </h3>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Search Title</Label><Input value={form.seo.title || ''} onChange={e => setForm({...form, seo: {...form.seo, title: e.target.value}})} /></div>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Search Description</Label><Textarea value={form.seo.description || ''} onChange={e => setForm({...form, seo: {...form.seo, description: e.target.value}})} className="min-h-[120px]" /></div>
                  </div>

                  <div className="space-y-8">
                     <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-3">
                        <LucideShare2 className="w-5 h-5 text-primary" /> Social Handshake
                     </h3>
                     
                     <div className="space-y-4">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Social Preview Visual (ogImage)</Label>
                        <div className="flex flex-col gap-6 p-8 bg-secondary/5 rounded-[2.5rem] border border-border/50 group hover:border-primary/20 transition-all">
                           <div className="flex flex-col sm:flex-row items-center gap-10">
                              <div className="relative w-40 h-24 bg-background rounded-2xl border-2 border-border/50 overflow-hidden shadow-inner flex items-center justify-center shrink-0">
                                 {((localPreviewMesh['seo.ogImage'] || form.seo.ogImage) && !brokenImages['seo.ogImage']) ? (
                                    <img 
                                       src={normalizeStorageUrl(localPreviewMesh['seo.ogImage'] || form.seo.ogImage)} 
                                       alt="Social Preview" 
                                       className="w-full h-full object-cover" 
                                       onError={() => handleImageError('seo.ogImage')}
                                    />
                                 ) : (
                                    <LucideImageIcon className="w-8 h-8 text-muted-foreground/20" />
                                 )}
                                 {uploadProgressMesh['seo.ogImage'] > 0 && (
                                    <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2">
                                       <LucideLoader2 className="w-5 h-5 animate-spin text-primary" />
                                       <span className="text-[8px] font-black">{Math.round(uploadProgressMesh['seo.ogImage'])}%</span>
                                    </div>
                                 )}
                              </div>
                              <div className="flex-1 space-y-3">
                                 <p className="text-[11px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider">
                                    Stabilize the visual node for Facebook, LinkedIn, and Twitter discovery. Optimized for 1200x630.
                                 </p>
                                 <Button 
                                    variant="outline" 
                                    size="sm" 
                                    onClick={() => document.getElementById('seo-asset-upload')?.click()} 
                                    className="rounded-xl h-10 px-6 text-[9px] font-black uppercase tracking-widest gap-2"
                                 >
                                    <LucideUpload className="w-3.5 h-3.5" /> Select Visual Node
                                 </Button>
                                 <input id="seo-asset-upload" type="file" className="hidden" accept="image/*" onChange={e => handleAssetUpload(e, 'seo.ogImage')} />
                              </div>
                           </div>
                           
                           {form.seo.ogImage && (
                              <div className="pt-4 border-t border-border/10 flex items-center justify-between">
                                 <p className="text-[9px] font-mono text-primary truncate max-w-[200px]">{form.seo.ogImage}</p>
                                 <Button variant="ghost" size="icon" onClick={() => setForm({...form, seo: {...form.seo, ogImage: ''}})} className="h-8 w-8 text-destructive rounded-lg hover:bg-destructive/5"><LucideX className="w-4 h-4" /></Button>
                              </div>
                           )}
                        </div>
                     </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="preview" className="h-full mt-0 animate-fade-in-up">
                 <div className="flex flex-col h-full bg-slate-100 rounded-[2.5rem] overflow-hidden border border-border/50"><header className="p-4 bg-white border-b flex justify-between items-center shrink-0 px-8"><div className="flex items-center gap-6"><h3 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2"><LucideEye className="w-4 h-4" /> Architectural Preview</h3><div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200"><button onClick={() => setPreviewDevice('desktop')} className={cn("p-1.5 rounded-lg transition-all", previewDevice === 'desktop' ? "bg-white shadow-sm" : "opacity-40")}><LucideMonitor className="w-3.5 h-3.5" /></button><button onClick={() => setPreviewDevice('mobile')} className={cn("p-1.5 rounded-lg transition-all", previewDevice === 'mobile' ? "bg-white shadow-sm" : "opacity-40")}><LucideSmartphone className="w-3.5 h-3.5" /></button></div></div><Badge variant="success" className="text-[8px] font-black px-3 py-1">REAL-TIME SYNC</Badge></header><div className="flex-1 bg-slate-200/50 p-12 overflow-y-auto custom-scrollbar flex justify-center items-start"><div className={cn("bg-white shadow-3xl overflow-hidden transition-all duration-700", previewDevice === 'desktop' ? "w-full min-h-[1000px] rounded-[3rem]" : "w-[375px] h-[667px] rounded-[3.5rem] border-[12px] border-gray-900 shadow-[0_40px_80px_rgba(0,0,0,0.4)]")}><iframe className="w-full h-full border-none" title="Live HTML Node Preview" srcDoc={`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0;padding:40px;font-family:sans-serif;color:#1a1a1a;}</style></head><body>${form.body.html || '<div style="padding:40px;text-align:center;color:#94a3b8;font-weight:900;text-transform:uppercase;font-size:10px;letter-spacing:0.2em;">Awaiting HTML Payload...</div>'}</body></html>`} /></div></div></div>
              </TabsContent>
            </div>
          </Tabs>

          <DialogFooter className="p-8 border-t border-border/20 shrink-0">
            <Button variant="ghost" onClick={() => setIsDialogOpen(false)} className="rounded-xl px-8 h-12">Cancel</Button>
            <Button onClick={handleSaveNode} disabled={isProcessing === 'save_node'} className="px-16 rounded-[2rem] h-14 font-black uppercase text-xs tracking-widest shadow-2xl bg-primary text-white">
              {isProcessing === 'save_node' ? <LucideLoader2 className="animate-spin w-4 h-4 mr-2" /> : <LucideSave className="w-4 h-4 mr-2" />} Stabilize Node
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
