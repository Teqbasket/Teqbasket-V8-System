'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  HardDrive, 
  ShieldCheck, 
  Loader2, 
  Save, 
  Server, 
  Lock, 
  Globe, 
  ArrowRight, 
  Settings2, 
  AlertCircle, 
  ShieldAlert,
  Terminal,
  Zap,
  RefreshCcw,
  Cloud,
  ExternalLink,
  ChevronLeft,
  Activity,
  CheckCircle2,
  Clock,
  Info,
  Upload,
  Plus,
  Trash2,
  ImageIcon,
  FileCheck,
  Eye,
  EyeOff,
  SearchCode,
  ShieldX,
  Gauge,
  Database,
  Binary
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { 
  getRemoteStorageConfig, 
  updateRemoteStorageConfig, 
  testRemoteStorageConnection,
  uploadTestImage,
  purgeTestImage,
  runRemoteStorageDiagnostics
} from '@/app/actions/remote-storage-management';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format } from 'date-fns';
import { Slider } from '@/components/ui/slider';

/**
 * APN Remote Storage Orchestration Node - SECURITY ENHANCED v4.5
 * 
 * Clinical viewport for managing high-fidelity cPanel storage endpoints.
 * Features: Connection Handshake, Binary Propagation Testing, and Forensic Diagnostics.
 * Hardened for 20MB scale and retrieval-based verification.
 */
export default function RemoteStoragePage() {
  const router = useRouter();
  const { user } = useUser();
  const { toast } = useToast();
  const { hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [isUploadingTest, setIsUploadingTest] = useState(false);
  const [isPurgingTest, setIsPurgingTest] = useState(false);
  const [isRunningDiag, setIsRunningDiag] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  
  const [testResult, setTestResult] = useState<any>(null);
  const [testUploadResult, setTestUploadResult] = useState<any>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [imageLoadError, setImageLoadError] = useState(false);
  const [diagResult, setDiagResult] = useState<any>(null);
  
  const testFileInputRef = useRef<HTMLInputElement>(null);
  
  const [form, setForm] = useState({
    provider: 'cPanel',
    publicBaseUrl: '',
    uploadEndpoint: '',
    downloadEndpoint: '',
    publicMediaPath: '',
    privateStoragePath: '',
    remoteApiKey: '',
    isApiKeySet: false
  });

  const canManage = hasPermission(APN_PERMISSIONS.SYSTEM_SETTINGS_MANAGE);

  const loadConfig = async (silent = false) => {
    if (!silent) setLoading(true);
    else setIsSyncing(true);
    
    try {
      const res = await getRemoteStorageConfig();
      if (res.success && res.data) {
        setForm(res.data);
      }
    } finally {
      setLoading(false);
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    if (permissionsLoaded && canManage) {
      loadConfig();
    } else if (permissionsLoaded && !canManage) {
      setLoading(false);
    }
  }, [permissionsLoaded, canManage]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSaving(true);
    try {
      const result = await updateRemoteStorageConfig(form);
      if (result.success) {
        toast({ title: "Endpoints Stabilized", description: "Remote storage configuration updated in registry." });
        await loadConfig(true);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestConnection = async () => {
    if (!user || isTesting) return;
    setIsTesting(true);
    setTestResult(null);
    
    try {
      const result = await testRemoteStorageConnection(form);
      setTestResult(result);
      if (result.success) {
        toast({ title: "Handshake Verified", description: result.message });
      } else {
        toast({ variant: "destructive", title: "Handshake Refused", description: result.error });
      }
    } finally {
      setIsTesting(false);
    }
  };

  const handleTestUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    
    // CLEAR OLD RESULTS FOR REAL-TIME SYNC
    setTestUploadResult(null);
    setUploadError(null);
    setImageLoadError(false);
    
    if (!file.type.startsWith('image/')) {
      toast({ variant: "destructive", title: "Invalid File", description: "Please select an image node." });
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      toast({ variant: "destructive", title: "Scale Violation", description: "Test image must be under 20MB." });
      return;
    }

    setIsUploadingTest(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const result = await uploadTestImage(formData);
      if (result.success) {
        setTestUploadResult(result);
        toast({ title: "Mission Successful", description: "Binary node verified and reachable." });
      } else {
        setUploadError(result.error);
        toast({ variant: "destructive", title: "Propagation Failed", description: result.error });
      }
    } finally {
      setIsUploadingTest(false);
      if (testFileInputRef.current) testFileInputRef.current.value = '';
    }
  };

  const handlePurgeTestImage = async () => {
    if (!testUploadResult?.fileName || isPurgingTest) return;
    setIsPurgingTest(true);
    try {
      const result = await purgeTestImage(testUploadResult.fileName);
      if (result.success) {
        toast({ title: "Artifact Purged", description: result.message });
        setTestUploadResult(null);
      } else {
        toast({ variant: "destructive", title: "Purge Failed", description: result.error });
      }
    } finally {
      setIsPurgingTest(false);
    }
  };

  const handleRunDiagnostics = async () => {
    if (!user || isRunningDiag) return;
    setIsRunningDiag(true);
    
    // CLEAR OLD RESULTS
    setDiagResult(null);
    
    try {
      const result = await runRemoteStorageDiagnostics();
      setDiagResult(result);
      if (result.retrieval?.status === 'PASSED') {
        toast({ title: "Mesh Verified", description: "All propagation stages passed clinical audit." });
      } else {
        toast({ variant: "destructive", title: "Audit Failed", description: "The technical diagnostics encountered an anomaly." });
      }
    } catch (e: any) {
      toast({ variant: "destructive", title: "Audit Interrupted", description: e.message });
    } finally {
      setIsRunningDiag(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Checking storage endpoints...</p>
      </div>
    );
  }

  if (!canManage) {
    return (
      <EmptyState 
        icon={Lock}
        title="Access Denied"
        description="Your identity node lacks permission to manage remote storage endpoints."
      />
    );
  }

  return (
    <div className="space-y-12 pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-4">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground group">
            <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back
          </button>
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Remote Storage
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">
            Orchestrate technical endpoints and encrypted keys for high-fidelity propagation via cPanel. Support up to 20MB.
          </p>
        </div>
        <div className="flex gap-4">
          <Button onClick={() => loadConfig(true)} disabled={isSyncing} variant="outline" className="gap-2 h-12 rounded-2xl border-border/50">
            {isSyncing ? <Loader2 className="w-4 h-4 animate-spin text-primary" /> : <RefreshCcw className="w-4 h-4 text-primary" />}
            Refresh Registry
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <form onSubmit={handleSave} className="space-y-8">
            <Card className="border-none glass-card p-10 space-y-10">
              <div className="space-y-8">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                    <Server className="w-6 h-6 text-primary" /> Endpoint Registry
                  </h3>
                  <Badge variant="outline" className="font-black text-[9px] uppercase tracking-widest border-primary/20 bg-primary/5 text-primary">Provider: {form.provider}</Badge>
                </div>
                
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Public Base URL</Label>
                    <Input 
                      placeholder="https://storage.sunsca.ca" 
                      value={form.publicBaseUrl} 
                      onChange={e => setForm({...form, publicBaseUrl: e.target.value})}
                      className="h-12 rounded-xl font-bold"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Upload Node (Endpoint)</Label>
                        <Input 
                          placeholder="/api/v1/propagate" 
                          value={form.uploadEndpoint} 
                          onChange={e => setForm({...form, uploadEndpoint: e.target.value})}
                          className="h-11 rounded-xl font-mono text-xs"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Download Node (Endpoint)</Label>
                        <Input 
                          placeholder="/api/v1/resolve" 
                          value={form.downloadEndpoint} 
                          onChange={e => setForm({...form, downloadEndpoint: e.target.value})}
                          className="h-11 rounded-xl font-mono text-xs"
                        />
                    </div>
                  </div>

                  <div className="space-y-2 pt-4">
                     <div className="flex justify-between items-center px-1">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-primary">Remote API Key (Secret)</Label>
                        <button 
                          type="button" 
                          onClick={() => setShowApiKey(!showApiKey)}
                          className="text-[9px] font-black uppercase text-muted-foreground hover:text-primary transition-all flex items-center gap-1.5"
                        >
                           {showApiKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                           {showApiKey ? 'Hide Key' : 'Reveal Mesh'}
                        </button>
                     </div>
                     <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40" />
                        <Input 
                          type={showApiKey ? 'text' : 'password'}
                          placeholder={form.isApiKeySet ? '••••••••••••••••' : 'Enter Handshake Token'} 
                          value={form.remoteApiKey} 
                          onChange={e => setForm({...form, remoteApiKey: e.target.value})}
                          className="h-12 pl-12 rounded-xl bg-primary/[0.02] border-primary/10 focus:border-primary/40 font-mono text-xs"
                        />
                     </div>
                     <p className="text-[8px] font-bold text-muted-foreground uppercase ml-1 opacity-60 italic">
                        The key will be encrypted via AES-256-GCM before stabilization in the registry.
                     </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-border/10">
                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Public Media Registry Path</Label>
                        <Input 
                          placeholder="public_html/mesh/media" 
                          value={form.publicMediaPath} 
                          onChange={e => setForm({...form, publicMediaPath: e.target.value})}
                          className="h-11 rounded-xl font-mono text-xs"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Private Storage Registry Path</Label>
                        <Input 
                          placeholder="storage/restricted/mesh" 
                          value={form.privateStoragePath} 
                          onChange={e => setForm({...form, privateStoragePath: e.target.value})}
                          className="h-11 rounded-xl font-mono text-xs"
                        />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-8 border-t border-border/20 flex flex-col sm:flex-row justify-between items-center gap-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handleTestConnection}
                  disabled={isTesting || !form.publicBaseUrl}
                  className="h-14 px-10 rounded-[2rem] gap-3 font-black uppercase text-xs border-primary/20 text-primary"
                >
                  {isTesting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Activity className="w-5 h-5 text-primary" />}
                  Test Connection
                </Button>

                <Button type="submit" disabled={isSaving} className="h-14 px-16 rounded-[2rem] gap-3 shadow-2xl">
                  {isSaving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
                  Stabilize Endpoints
                </Button>
              </div>
            </Card>
          </form>

          {testResult && (
            <Card className={cn(
              "border-none glass-card p-8 animate-fade-in-up",
              testResult.success ? "border-l-8 border-green-500 bg-green-500/5" : "border-l-8 border-destructive bg-destructive/5"
            )}>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-4">
                   <div className={cn(
                     "w-14 h-14 rounded-2xl flex items-center justify-center border shadow-inner",
                     testResult.success ? "bg-green-500/10 border-green-500/20 text-green-500" : "bg-destructive/10 border-destructive/20 text-destructive"
                   )}>
                      {testResult.success ? <CheckCircle2 className="w-7 h-7" /> : <ShieldAlert className="w-7 h-7" />}
                   </div>
                   <div className="space-y-1">
                      <p className="text-lg font-black uppercase tracking-tight">
                        {testResult.success ? 'Handshake Established' : 'Connection Refused'}
                      </p>
                      <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest leading-relaxed">
                        {testResult.success ? testResult.message : testResult.error}
                      </p>
                   </div>
                </div>

                <div className="flex gap-8 text-right">
                   <div className="space-y-1">
                      <p className="text-[9px] font-black uppercase text-muted-foreground opacity-60 tracking-widest">Latency</p>
                      <p className="text-xl font-black tracking-tighter">{testResult.latency}</p>
                   </div>
                   <div className="space-y-1">
                      <p className="text-[9px] font-black uppercase text-muted-foreground opacity-60 tracking-widest">Temporal node</p>
                      <p className="text-xs font-bold">{testResult.timestamp ? format(new Date(testResult.timestamp), 'HH:mm:ss') : '---'}</p>
                   </div>
                </div>
              </div>
            </Card>
          )}

          <Card className="border-none glass-card p-10 space-y-8 animate-fade-in-up shadow-3xl">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="space-y-2">
                <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                  <Upload className="w-6 h-6 text-primary" /> Binary Handshake Test
                </h3>
                <p className="text-sm font-medium text-muted-foreground">Verify end-to-end binary propagation to the remote registry (Max 20MB).</p>
              </div>
              
              <div className="flex gap-4">
                <input 
                  type="file" 
                  ref={testFileInputRef} 
                  className="hidden" 
                  accept="image/*" 
                  onChange={handleTestUpload} 
                />
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => testFileInputRef.current?.click()}
                  disabled={isUploadingTest || !form.publicBaseUrl}
                  className="h-12 px-6 rounded-2xl gap-3 font-black uppercase text-[10px] tracking-widest border-primary/20 text-primary shadow-xl"
                >
                  {isUploadingTest ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  Select Test Asset
                </Button>
              </div>
            </div>

            {isUploadingTest && (
              <div className="py-12 border-t border-border/10 flex flex-col items-center justify-center gap-4 animate-pulse">
                <Loader2 className="w-12 h-12 text-primary animate-spin" />
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Orchestructing Propagation Mesh...</p>
              </div>
            )}

            {!isUploadingTest && uploadError && (
              <div className="pt-10 border-t border-border/10">
                <div className="p-8 bg-destructive/5 rounded-[2rem] border-2 border-destructive/20 flex flex-col items-center text-center gap-4">
                  <ShieldAlert className="w-10 h-10 text-destructive" />
                  <div className="space-y-1">
                    <p className="text-lg font-black uppercase text-destructive tracking-tight">Propagation Anomaly</p>
                    <p className="text-xs font-bold text-destructive/80 uppercase leading-relaxed max-w-md mx-auto">{uploadError}</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => testFileInputRef.current?.click()} className="mt-2 border-destructive/20 text-destructive hover:bg-destructive/5">
                    Retry Test Node
                  </Button>
                </div>
              </div>
            )}

            {!isUploadingTest && testUploadResult?.success && (
              <div className="pt-10 border-t border-border/10 space-y-10 animate-fade-in-up">
                <div className="flex flex-col md:flex-row gap-10 items-start">
                  <div className="relative group shrink-0">
                    <div className="w-40 h-40 rounded-[2.5rem] border-4 border-background bg-secondary/10 overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.2)] relative group-hover:scale-105 transition-transform duration-700 flex items-center justify-center">
                      {testUploadResult.publicUrl && !imageLoadError ? (
                        <Image 
                          src={testUploadResult.publicUrl} 
                          alt="Test Handshake Visual" 
                          fill 
                          className="object-cover" 
                          unoptimized 
                          onError={() => setImageLoadError(true)}
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-2 opacity-40 text-center px-4">
                          <ImageIcon className="w-12 h-12 text-muted-foreground/20" />
                          <p className="text-[8px] font-black uppercase leading-tight">Preview Handshake Failed</p>
                        </div>
                      )}
                    </div>
                    {!imageLoadError && (
                       <Badge variant="success" className="absolute -top-3 -right-3 px-4 py-1 font-black text-[8px] uppercase tracking-widest shadow-2xl border-white/20">
                          <CheckCircle2 className="w-2.5 h-2.5 mr-1.5" /> STABILIZED
                       </Badge>
                    )}
                  </div>

                  <div className="flex-1 space-y-6">
                    <div className="space-y-4">
                      <div className="p-5 bg-secondary/5 rounded-2xl border border-border/50 group hover:border-primary/20 transition-all">
                        <p className="text-[9px] font-black uppercase text-primary tracking-widest opacity-60">Resolved Remote Endpoint</p>
                        <p className="text-[11px] font-mono font-bold truncate mt-2 text-foreground/80">{testUploadResult.publicUrl}</p>
                      </div>
                      <div className="p-5 bg-secondary/5 rounded-2xl border border-border/50 group hover:border-primary/20 transition-all">
                        <p className="text-[9px] font-black uppercase text-primary tracking-widest opacity-60">Technical Node Filename</p>
                        <p className="text-[11px] font-mono font-bold truncate mt-2 text-foreground/80">{testUploadResult.fileName}</p>
                      </div>
                    </div>
                    
                    <div className="flex gap-4">
                      <Button 
                        variant="outline" 
                        onClick={() => window.open(testUploadResult.publicUrl, '_blank')}
                        className="rounded-xl h-11 px-6 gap-3 font-black uppercase text-[10px] tracking-widest border-border/50"
                      >
                        <ExternalLink className="w-4 h-4" /> Verify In Browser
                      </Button>
                      <Button 
                        variant="ghost" 
                        onClick={handlePurgeTestImage}
                        disabled={isPurgingTest}
                        className="rounded-xl h-11 px-6 gap-3 font-black uppercase text-[10px] tracking-widest text-destructive hover:bg-destructive/5"
                      >
                        {isPurgingTest ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                        Purge Artifact
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 flex gap-4">
                   <FileCheck className="w-5 h-5 text-primary shrink-0" />
                   <p className="text-[10px] font-bold text-muted-foreground leading-relaxed uppercase tracking-widest">
                     The technical handshake has been confirmed. The binary artifact has been successfully propagated to the remote registry and is reachable via the public endpoint.
                   </p>
                </div>
              </div>
            )}
          </Card>

          {/* --- REMOTE STORAGE DIAGNOSTICS PANEL --- */}
          <Card className="border-none glass-card p-10 space-y-8 animate-fade-in-up shadow-3xl">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="space-y-2">
                <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                  <SearchCode className="w-6 h-6 text-primary" /> Technical Diagnostics
                </h3>
                <p className="text-sm font-medium text-muted-foreground">Forensic multi-stage audit of the propagation mesh.</p>
              </div>
              <Button 
                onClick={handleRunDiagnostics} 
                disabled={isRunningDiag || !form.publicBaseUrl}
                className="h-14 px-12 rounded-[2rem] gap-3 shadow-3xl bg-primary text-white font-black uppercase text-xs tracking-widest"
              >
                {isRunningDiag ? <Loader2 className="w-4 h-4 animate-spin" /> : <Gauge className="w-5 h-5" />}
                Run Full Audit
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-border/10">
              {[
                { key: 'config', label: 'Configuration Registry', icon: Database },
                { key: 'handshake', label: 'Connectivity Handshake', icon: Activity },
                { key: 'upload', label: 'Binary Ingestion', icon: Zap },
                { key: 'retrieval', label: 'Public Reachability', icon: Globe }
              ].map((step) => {
                const result = diagResult?.[step.key];
                const status = result?.status || 'NOT RUN';
                const isPassed = status === 'PASSED';
                const isFailed = status === 'FAILED';

                return (
                  <div key={step.key} className="p-6 bg-secondary/5 rounded-3xl border border-border/50 group hover:border-primary/20 transition-all flex flex-col gap-4">
                    <div className="flex justify-between items-start">
                       <div className="flex items-center gap-4">
                          <div className={cn(
                            "w-10 h-10 rounded-xl flex items-center justify-center border transition-all duration-500",
                            isPassed ? "bg-green-500/10 border-green-500/20 text-green-600" :
                            isFailed ? "bg-destructive/10 border-destructive/20 text-destructive" :
                            "bg-background/50 border-border/50 text-muted-foreground/40"
                          )}>
                             <step.icon className="w-5 h-5" />
                          </div>
                          <div>
                             <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Stage Audit</p>
                             <h4 className="font-bold text-sm uppercase">{step.label}</h4>
                          </div>
                       </div>
                       <Badge 
                        variant={isPassed ? 'success' : isFailed ? 'destructive' : 'outline'}
                        className="font-black text-[8px] uppercase px-3 h-6"
                       >
                         {status}
                       </Badge>
                    </div>

                    {result && (
                      <div className="space-y-3 animate-fade-in-up">
                         <p className={cn("text-[10px] font-bold leading-relaxed uppercase", isFailed ? "text-destructive" : "text-muted-foreground")}>
                           {result.message}
                         </p>
                         <div className="flex items-center gap-4 text-[9px] font-black uppercase tracking-widest opacity-40">
                            <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {result.time}ms</span>
                            {result.httpStatus > 0 && <span className="flex items-center gap-1.5"><Terminal className="w-3 h-3" /> Status: {result.httpStatus}</span>}
                         </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {diagResult && (
              <div className="p-6 bg-primary/5 rounded-[2.5rem] border border-primary/20 flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center border border-primary/20 shadow-inner">
                     <Binary className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-[9px] font-black uppercase text-primary tracking-widest opacity-60">Audit ID Reference</p>
                    <p className="text-xs font-black uppercase font-mono">{diagResult.id}</p>
                  </div>
                </div>
                <p className="text-[9px] font-medium text-muted-foreground leading-relaxed uppercase text-center sm:text-right max-w-md">
                   This ID can be used to correlate this audit node with the protected Next.js server logs for detailed technical discovery.
                </p>
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="border-none glass-card p-8 space-y-8 overflow-hidden relative shadow-2xl">
            <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
               <ShieldCheck className="w-32 h-32 text-primary" />
            </div>
            
            <h4 className="text-lg font-black tracking-tight uppercase flex items-center gap-3">
              <Lock className="w-6 h-6 text-primary" /> Security Mesh
            </h4>
            
            <div className="space-y-6 relative z-10">
               <div className="p-6 bg-background/50 border border-border/50 rounded-2xl space-y-4">
                  <div className="flex justify-between items-center">
                     <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Handshake Token</span>
                     {form.isApiKeySet ? (
                        <Badge variant="success" className="gap-1.5 px-3 h-6 font-black uppercase">
                           <CheckCircle2 className="w-3 h-3" /> Stabilized
                        </Badge>
                     ) : (
                        <Badge variant="destructive" className="gap-1.5 px-3 h-6 font-black uppercase">
                           <AlertCircle className="w-3 h-3" /> Not Found
                        </Badge>
                     )}
                  </div>
                  <p className="text-[10px] font-medium text-muted-foreground text-[10px] font-medium leading-relaxed uppercase tracking-wider">
                     The token <code className="text-primary bg-primary/5 px-1 rounded">CPANEL_REMOTE_API_KEY</code> is required for all binary propagation cycles. It is prioritized from the registry if available.
                  </p>
               </div>

               <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 flex gap-4">
                  <Terminal className="w-5 h-5 text-primary shrink-0" />
                  <p className="text-[9px] font-bold text-muted-foreground leading-relaxed uppercase tracking-widest">
                    Zero-Trust Enforcement: Registry tokens are encrypted and strictly server-side.
                  </p>
               </div>
            </div>
          </Card>

          <Card className="border-none glass-card p-8 shadow-xl">
             <h4 className="text-sm font-black uppercase tracking-widest text-primary mb-6 flex items-center gap-2">
                <Zap className="w-4 h-4" /> Live Telemetry
             </h4>
             <div className="space-y-4">
                <div className="flex justify-between items-center">
                   <span className="text-[10px] font-black uppercase opacity-60">Status</span>
                   <StatusIndicator status={form.isApiKeySet ? 'success' : 'error'} label={form.isApiKeySet ? 'READY' : 'OFFLINE'} />
                </div>
                <div className="flex justify-between items-center">
                   <span className="text-[10px] font-black uppercase opacity-60">Encryption Layer</span>
                   <Badge variant="outline" className="text-[8px] font-black uppercase">AES-256-GCM</Badge>
                </div>
                <div className="flex justify-between items-center">
                   <span className="text-[10px] font-black uppercase opacity-60">Propagation Limit</span>
                   <Badge variant="outline" className="text-[8px] font-black uppercase">20 MB</Badge>
                </div>
             </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
