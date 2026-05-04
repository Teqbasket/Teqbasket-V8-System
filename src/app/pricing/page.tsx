'use client';

import { useState } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { CheckCircle2, Zap, ShieldCheck, HelpCircle, Loader2, CreditCard, Lock, Clock, Users2, Headphones } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";

export default function PricingPage() {
  const db = useFirestore();
  const pricingQuery = useMemoFirebase(() => db ? collection(db, 'pricing-plans') : null, [db]);
  const { data: plans, isLoading: loading } = useCollection(pricingQuery);
  
  const [isYearly, setIsYearly] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const handleSubscribe = (plan: any) => {
    const priceId = isYearly ? plan.stripeYearlyPriceId : plan.stripeMonthlyPriceId;
    
    if (!priceId) {
      toast({
        title: "Integration Required",
        description: "This pricing tier is currently for inquiry only. Please contact sales.",
        variant: "destructive"
      });
      return;
    }

    setProcessingId(plan.id);
    
    setTimeout(() => {
      toast({
        title: "Redirecting to Secure Checkout",
        description: `Connecting to ${isYearly ? 'yearly' : 'monthly'} billing processor for ${plan.name} tier...`,
      });
      
      setTimeout(() => {
        setProcessingId(null);
        alert("This is a prototype. In production, you would now be at Stripe's secure checkout page.");
      }, 2000);
    }, 1000);
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <main className="pt-32 pb-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 text-center">
          <div className="mb-16">
            <Badge variant="outline" className="border-accent/30 text-accent px-4 py-1.5 rounded-full mb-4">
              <Zap className="w-3 h-3 mr-2" /> Flexible Subscriptions
            </Badge>
            <h1 className="text-4xl lg:text-6xl font-bold mb-6">Simple, Transparent <span className="text-primary">Pricing</span></h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Choose the perfect plan for your business needs. Save up to 20% with our yearly billing options.
            </p>

            <div className="flex items-center justify-center gap-4 mt-10">
              <Label className={`text-lg font-medium ${!isYearly ? 'text-foreground' : 'text-muted-foreground'}`}>Monthly</Label>
              <Switch checked={isYearly} onCheckedChange={setIsYearly} className="data-[state=checked]:bg-primary" />
              <div className="flex items-center gap-2">
                <Label className={`text-lg font-medium ${isYearly ? 'text-foreground' : 'text-muted-foreground'}`}>Yearly</Label>
                <Badge className="bg-green-500/10 text-green-500 border-green-500/20 font-bold uppercase text-[10px]">Save 20%</Badge>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p className="text-muted-foreground">Syncing pricing data...</p>
            </div>
          ) : !plans || plans.length === 0 ? (
            <div className="bg-secondary/10 border border-dashed border-border rounded-3xl p-20">
              <p className="text-muted-foreground italic">Our subscription plans are currently being restructured. Please check back later.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...(plans || [])].sort((a,b) => (a.priority || 0) - (b.priority || 0)).map((plan) => (
                <Card 
                  key={plan.id} 
                  className={`relative flex flex-col h-full border-border transition-all duration-500 hover:-translate-y-2 ${plan.isPopular ? 'border-primary shadow-2xl shadow-primary/10 bg-primary/5' : 'bg-secondary/10'}`}
                >
                  {plan.isPopular && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-primary text-white text-xs font-bold rounded-full z-10">
                      BEST VALUE
                    </div>
                  )}
                  
                  <CardHeader className="text-left pt-10">
                    <CardTitle className="text-2xl font-bold mb-2">{plan.name}</CardTitle>
                    <p className="text-muted-foreground text-sm line-clamp-2 mb-4">{plan.description || 'Professional grade infrastructure and support.'}</p>
                    
                    <div className="grid grid-cols-2 gap-2 mb-6">
                      <div className="p-2 bg-background/50 rounded-lg border border-border/50 flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground uppercase font-bold"><Clock className="w-3 h-3" /> Trial</div>
                        <div className="text-xs font-bold">{plan.trialDays || 0} Days Free</div>
                      </div>
                      <div className="p-2 bg-background/50 rounded-lg border border-border/50 flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground uppercase font-bold"><Users2 className="w-3 h-3" /> Seats</div>
                        <div className="text-xs font-bold">{plan.maxUsers || 0} Members</div>
                      </div>
                    </div>

                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold">${isYearly ? plan.yearlyPrice : plan.monthlyPrice}</span>
                      <span className="text-muted-foreground text-sm">/{isYearly ? 'yr' : 'mo'}</span>
                    </div>
                  </CardHeader>

                  <CardContent className="flex-1 text-left pt-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3 text-sm font-bold text-accent">
                         <Headphones className="w-4 h-4" /> {plan.supportTier || 'Standard Support'}
                      </div>
                      {plan.features?.map((feature: string, i: number) => (
                        <div key={i} className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                          <span className="text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>

                  <CardFooter className="pt-8 pb-10">
                    <Button 
                      disabled={processingId === plan.id}
                      onClick={() => handleSubscribe(plan)}
                      className={`w-full h-12 text-lg font-bold rounded-full gap-2 transition-all ${plan.isPopular ? 'bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20' : 'bg-secondary hover:bg-secondary/80'}`}
                    >
                      {processingId === plan.id ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <CreditCard className="w-5 h-5" />
                          {plan.stripeMonthlyPriceId ? 'Get Started Now' : 'Contact Sales'}
                        </>
                      )}
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}

          <div className="mt-24 max-w-4xl mx-auto border-t border-border pt-16">
            <h2 className="text-3xl font-bold mb-12">Frequently Asked Questions</h2>
            <div className="grid md:grid-cols-2 gap-8 text-left">
              <div className="space-y-2">
                <h4 className="font-bold flex items-center gap-2"><HelpCircle className="w-4 h-4 text-primary" /> Can I cancel anytime?</h4>
                <p className="text-sm text-muted-foreground">Yes, all our monthly plans can be cancelled at the end of your billing cycle without penalty.</p>
              </div>
              <div className="space-y-2">
                <h4 className="font-bold flex items-center gap-2"><Clock className="w-4 h-4 text-primary" /> How does the trial work?</h4>
                <p className="text-sm text-muted-foreground">You can start your trial without a credit card. At the end of the period, you can choose to upgrade.</p>
              </div>
              <div className="space-y-2">
                <h4 className="font-bold flex items-center gap-2"><HelpCircle className="w-4 h-4 text-primary" /> Is there a free trial?</h4>
                <p className="text-sm text-muted-foreground">We offer a 14-day full feature trial on our Professional plan for new business accounts.</p>
              </div>
              <div className="space-y-2">
                <h4 className="font-bold flex items-center gap-2"><Lock className="w-4 h-4 text-green-500" /> Secure Payments</h4>
                <p className="text-sm text-muted-foreground">All transactions are processed through Stripe with 256-bit encryption. We never store your card details.</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}