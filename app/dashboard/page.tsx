"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { GlassCard, GlassButton } from "@/components/ui/glass";
import { formatRelativeTime, formatCurrency, cn } from "@/lib/utils";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  XCircle,
  PlayCircle,
} from "lucide-react";

export default function DashboardOverview() {
  const { data: summary, isLoading: summaryLoading } = useQuery({
    queryKey: ["summary"],
    queryFn: () => apiClient.getSummary("1"),
  });

  const { data: runs } = useQuery({
    queryKey: ["runs"],
    queryFn: () => apiClient.getRuns(),
  });

  const { data: alerts } = useQuery({
    queryKey: ["alerts"],
    queryFn: () => apiClient.getAlerts(),
  });

  const latestRun = runs?.[0];
  const recentAlerts = alerts?.slice(0, 5) || [];

  const handleRunPipeline = async () => {
    alert("Pipeline run triggered!");
  };

  console.log("Summary data:", summary);

  if (summaryLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-white/10 rounded animate-pulse" />
        <div className="grid md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <GlassCard key={i} className="h-32 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Overview</h1>
          <p className="text-muted-foreground mt-1">
            Monitor your accounting pipeline
          </p>
        </div>
        <GlassButton variant="primary" size="lg" onClick={handleRunPipeline}>
          <PlayCircle className="mr-2 h-5 w-5" />
          Run Pipeline
        </GlassButton>
      </div>

      {/* Status Cards */}
      <div className="grid md:grid-cols-4 gap-6">
        <GlassCard>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <Clock className="h-5 w-5 text-blue-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Last Run</p>
              <p className="text-lg font-semibold">
                {latestRun ? formatRelativeTime(latestRun.started_at) : "Never"}
              </p>
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "h-10 w-10 rounded-lg flex items-center justify-center",
                latestRun?.status === "completed" && "bg-green-500/10",
                latestRun?.status === "failed" && "bg-red-500/10",
                latestRun?.status === "running" && "bg-yellow-500/10",
                !latestRun && "bg-gray-500/10"
              )}
            >
              {latestRun?.status === "completed" && (
                <CheckCircle2 className="h-5 w-5 text-green-500" />
              )}
              {latestRun?.status === "failed" && (
                <XCircle className="h-5 w-5 text-red-500" />
              )}
              {latestRun?.status === "running" && (
                <Activity className="h-5 w-5 text-yellow-500 animate-pulse" />
              )}
              {!latestRun && (
                <Activity className="h-5 w-5 text-gray-500" />
              )}
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <p className="text-lg font-semibold capitalize">
                {latestRun?.status || "No runs"}
              </p>
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Alerts</p>
              <p className="text-lg font-semibold tabular-nums">
                {(summary?.alerts_count?.error || 0) +
                  (summary?.alerts_count?.warning || 0) +
                  (summary?.alerts_count?.info || 0)}
              </p>
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
              <Activity className="h-5 w-5 text-purple-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Transactions</p>
              <p className="text-lg font-semibold tabular-nums">
                {summary?.total_transactions?.toLocaleString() || 0}
              </p>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Recent Alerts */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Recent Alerts</h2>
        <div className="space-y-3">
          {recentAlerts.length === 0 ? (
            <GlassCard>
              <p className="text-center text-muted-foreground py-8">
                No alerts yet
              </p>
            </GlassCard>
          ) : (
            recentAlerts.map((alert) => (
              <GlassCard key={alert.id} hover className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "h-2 w-2 rounded-full",
                      alert.severity === "error" && "bg-red-500",
                      alert.severity === "warning" && "bg-amber-500",
                      alert.severity === "info" && "bg-blue-500"
                    )}
                  />
                  <div>
                    <p className="font-medium">{alert.message}</p>
                    <p className="text-sm text-muted-foreground">
                      {alert.rule_id} · {formatRelativeTime(alert.created_at)}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    "text-xs px-2 py-1 rounded-full",
                    alert.severity === "error" && "bg-red-500/10 text-red-500",
                    alert.severity === "warning" && "bg-amber-500/10 text-amber-500",
                    alert.severity === "info" && "bg-blue-500/10 text-blue-500"
                  )}
                >
                  {alert.severity}
                </span>
              </GlassCard>
            ))
          )}
        </div>
      </div>

      {/* Summary Stats */}
      {summary && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Transaction Summary</h2>
          <div className="grid md:grid-cols-4 gap-6">
            <GlassCard>
              <p className="text-sm text-muted-foreground mb-2">Total Amount</p>
              <p className="text-2xl font-bold tabular-nums">
                {formatCurrency(summary.total_amount || 0)}
              </p>
            </GlassCard>
            <GlassCard>
              <p className="text-sm text-muted-foreground mb-2">Business</p>
              <p className="text-2xl font-bold tabular-nums">
                {formatCurrency(summary.by_classification?.business || 0)}
              </p>
            </GlassCard>
            <GlassCard>
              <p className="text-sm text-muted-foreground mb-2">Personal</p>
              <p className="text-2xl font-bold tabular-nums">
                {formatCurrency(summary.by_classification?.personal || 0)}
              </p>
            </GlassCard>
            <GlassCard>
              <p className="text-sm text-muted-foreground mb-2">Misc</p>
              <p className="text-2xl font-bold tabular-nums">
                {formatCurrency(summary.by_classification?.misc || 0)}
              </p>
            </GlassCard>
          </div>
        </div>
      )}
    </div>
  );
}
