"use client";

import Link from "next/link";
import { GlassCard, GlassButton } from "@/components/ui/glass";
import { ArrowRight, BarChart3, Shield, Zap } from "lucide-react";
import { apiClient } from "@/lib/api";
import { useRouter } from "next/navigation";

export default function LandingPage() {
  const router = useRouter();

  const handleTryDemo = () => {
    apiClient.setDemoMode(true);
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <div className="max-w-6xl w-full space-y-12">
        {/* Hero Section */}
        <div className="text-center space-y-6">
          <h1 className="text-6xl md:text-7xl font-bold tracking-tight bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-transparent">
            FinPipe
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
            Multi-client accounting automation pipeline with QuickBooks
            integration
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <GlassButton size="lg" variant="primary" onClick={handleTryDemo}>
              Try Demo
              <ArrowRight className="ml-2 h-5 w-5" />
            </GlassButton>
            <Link href="/dashboard">
              <GlassButton size="lg">Go to Dashboard</GlassButton>
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 mt-16">
          <GlassCard className="space-y-4">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Zap className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">Automated Pipeline</h3>
            <p className="text-muted-foreground">
              Pull from QuickBooks, classify transactions, detect anomalies, and
              reconcile bank statements automatically.
            </p>
          </GlassCard>

          <GlassCard className="space-y-4">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <BarChart3 className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">Actionable Insights</h3>
            <p className="text-muted-foreground">
              Budget variance analysis, validation alerts, and reconciliation
              reports at your fingertips.
            </p>
          </GlassCard>

          <GlassCard className="space-y-4">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">Multi-Client Ready</h3>
            <p className="text-muted-foreground">
              Manage multiple clients with isolated data, separate runs, and
              per-client configuration.
            </p>
          </GlassCard>
        </div>

        {/* Footer */}
        <div className="text-center text-sm text-muted-foreground pt-12">
          <p>Built with Next.js, TypeScript, and TanStack Query</p>
        </div>
      </div>
    </div>
  );
}
