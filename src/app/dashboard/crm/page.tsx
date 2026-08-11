
'use client';

import React, { useState } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  Filter, 
  MoreVertical, 
  Mail, 
  Phone, 
  Globe,
  ArrowUpRight,
  BadgeCheck,
  Clock,
  Briefcase
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { generateAPNId } from '@/lib/id-generator';

const mockLeads = [
  { id: 1, name: 'Solis Energy', contact: 'Mark Vance', email: 'mark@solis.io', status: 'Qualification', source: 'Website', serial: 1024 },
  { id: 2, name: 'Quantum Leap', contact: 'Sarah Chen', email: 's.chen@quantum.com', status: 'Proposal', source: 'Referral', serial: 1025 },
  { id: 3, name: 'Nexus Logistics', contact: 'Jim Beam', email: 'jb@nexus.log', status: 'Discovery', source: 'LinkedIn', serial: 1026 },
];

const mockClients = [
  { id: 1, name: 'Apex Finance', industry: 'Fintech', status: 'Active', value: '$45,000', serial: 1001 },
  { id: 2, name: 'RetailFlow', industry: 'E-commerce', status: 'Active', value: '$22,500', serial: 1002 },
  { id: 3, name: 'Nexus Corp', industry: 'Infrastructure', status: 'Onboarding', value: '$88,200', serial: 1003 },
];

export default function CRMPage() {
  const [activeTab, setActiveTab] = useState('clients');

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Client Relations Mesh
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Synchronized lead propagation and client lifecycle management.
          </p>
        </div>
        <div className="flex gap-4">
          <button className="inline-flex items-center px-6 py-3 border border-border/50 glass-card hover:bg-secondary/80 transition-all text-sm font-bold rounded-2xl soft-shadow group">
            <Filter className="w-4 h-4 mr-2 text-primary" />
            Filter Nodes
          </button>
          <button className="inline-flex items-center px-6 py-3 bg-primary text-primary-foreground rounded-2xl hover:opacity-90 hover:scale-[1.02] active:scale-[0.98] transition-all text-sm font-bold gap-2 shadow-2xl shadow-primary/25">
            <UserPlus className="w-5 h-5" />
            New Entity
          </button>
        </div>
      </div>

      <Tabs defaultValue="clients" className="space-y-8" onValueChange={setActiveTab}>
        <div className="flex items-center justify-between">
          <TabsList className="bg-secondary/30 p-1.5 rounded-2xl border border-border/50 backdrop-blur-sm h-auto">
            <TabsTrigger value="clients" className="px-8 py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg font-bold transition-all">
              Active Clients
            </TabsTrigger>
            <TabsTrigger value="leads" className="px-8 py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg font-bold transition-all">
              Sales Pipeline
            </TabsTrigger>
          </TabsList>
          
          <div className="relative w-64 hidden lg:block">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder={`Search ${activeTab}...`} 
              className="w-full pl-12 pr-4 py-3 bg-secondary/30 border-transparent border focus:border-primary/20 rounded-2xl text-sm focus:outline-none transition-all font-medium"
            />
          </div>
        </div>

        <TabsContent value="clients" className="animate-fade-in-up">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {mockClients.map((client) => (
              <Card key={client.id} className="border-none glass-card hover:scale-[1.02] transition-all duration-500 group overflow-hidden">
                <CardHeader className="p-8 pb-4 flex flex-row items-center justify-between space-y-0">
                  <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 group-hover:scale-110 transition-transform duration-500">
                    <BadgeCheck className="w-6 h-6 text-primary" />
                  </div>
                  <button className="p-2 rounded-xl hover:bg-secondary/50 transition-colors">
                    <MoreVertical className="w-5 h-5 text-muted-foreground" />
                  </button>
                </CardHeader>
                <CardContent className="p-8 pt-0">
                  <div className="space-y-1 mb-6">
                    <h3 className="text-2xl font-black tracking-tight group-hover:text-primary transition-colors">{client.name}</h3>
                    <p className="text-[10px] font-bold font-mono uppercase tracking-widest text-primary/70">
                      {generateAPNId('CL', client.serial)}
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Industry</p>
                      <p className="text-sm font-bold">{client.industry}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Contract Value</p>
                      <p className="text-sm font-bold text-primary">{client.value}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-6 border-t border-border/20">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-green-500">{client.status}</span>
                    </div>
                    <button className="text-[10px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2 hover:translate-x-1 transition-transform">
                      Open Profile <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="leads" className="animate-fade-in-up">
          <Card className="border-none glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border/50 bg-secondary/10">
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Lead Entity</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Primary Contact</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Propagation Stage</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Channel Source</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/20">
                  {mockLeads.map((lead) => (
                    <tr key={lead.id} className="group hover:bg-secondary/20 transition-all cursor-pointer">
                      <td className="p-6">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center border border-primary/10">
                            <Briefcase className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-bold group-hover:text-primary transition-colors">{lead.name}</p>
                            <p className="text-[9px] font-mono text-muted-foreground">{generateAPNId('CL', lead.serial)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-6">
                        <p className="font-semibold text-sm">{lead.contact}</p>
                        <p className="text-xs text-muted-foreground">{lead.email}</p>
                      </td>
                      <td className="p-6">
                        <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest rounded-full border border-primary/20">
                          {lead.status}
                        </span>
                      </td>
                      <td className="p-6">
                        <div className="flex items-center gap-2 text-xs font-medium">
                          <Globe className="w-3.5 h-3.5 text-muted-foreground" />
                          {lead.source}
                        </div>
                      </td>
                      <td className="p-6 text-right">
                        <button className="p-2 rounded-xl hover:bg-background/50 transition-all">
                          <MoreVertical className="w-5 h-5 text-muted-foreground" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
