
"use client";

import { useState } from "react";
import { aiServiceProjectFinder, type AIServiceProjectFinderOutput } from "@/ai/flows/ai-service-project-finder";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, Send, Loader2, CheckCircle2, Layout, Briefcase } from "lucide-react";

export default function AIAssistantPage() {
  const [inquiry, setInquiry] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<AIServiceProjectFinderOutput | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiry.trim()) return;

    setLoading(true);
    try {
      const output = await aiServiceProjectFinder({ inquiry });
      setResults(output);
    } catch (error) {
      console.error("Assistant Error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-32 pb-20">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-2 text-accent mb-4">
              <Sparkles className="w-6 h-6" />
              <span className="font-semibold uppercase tracking-widest">Powered by TEQ Assistant</span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold mb-4">How can the <span className="text-primary">TEQ Assistant</span> help your business?</h1>
            <p className="text-muted-foreground text-lg">
              Describe your business challenges or project requirements, and our intelligent assistant will suggest the most relevant services and past projects from our portfolio.
            </p>
          </div>

          <Card className="bg-secondary/20 border-border shadow-2xl overflow-hidden mb-12">
            <CardContent className="p-8">
              <form onSubmit={handleSubmit} className="flex gap-4">
                <Input 
                  placeholder="e.g., I want to build a secure e-commerce platform with AI recommendations..."
                  value={inquiry}
                  onChange={(e) => setInquiry(e.target.value)}
                  className="flex-1 h-14 bg-background border-border text-lg focus:ring-primary"
                  disabled={loading}
                />
                <Button 
                  type="submit" 
                  size="lg" 
                  className="h-14 px-8 bg-primary hover:bg-primary/90 font-bold"
                  disabled={loading}
                >
                  {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Send className="w-6 h-6" />}
                </Button>
              </form>
            </CardContent>
          </Card>

          {results && (
            <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Suggested Services */}
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <Layout className="w-6 h-6 text-accent" />
                  <h2 className="text-2xl font-bold">Suggested Services</h2>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  {results.suggestedServices.map((service, i) => (
                    <Card key={i} className="bg-background border-border hover:border-accent/50 transition-colors">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-xl flex items-center gap-2">
                          <CheckCircle2 className="w-5 h-5 text-accent" />
                          {service.name}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                          {service.description}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Suggested Projects */}
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <Briefcase className="w-6 h-6 text-primary" />
                  <h2 className="text-2xl font-bold">Relevant Case Studies</h2>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  {results.suggestedProjects.map((project, i) => (
                    <Card key={i} className="bg-background border-border hover:border-primary/50 transition-colors">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-xl flex items-center gap-2">
                          <CheckCircle2 className="w-5 h-5 text-primary" />
                          {project.name}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                          {project.description}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
