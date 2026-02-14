"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { GlassCard } from "@/components/ui/glass";
import { formatDateTime, formatRelativeTime } from "@/lib/utils";
import { CheckCircle2, XCircle, Clock, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

export default function RunsPage() {
  const { data: runs, isLoading } = useQuery({
    queryKey: ["runs"],
    queryFn: () => apiClient.getRuns(),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Runs</h1>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <GlassCard key={i} className="h-24 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Runs</h1>
        <p className="text-muted-foreground mt-1">
          View sync run history and status
        </p>
      </div>

      <div className="space-y-3">
        {runs?.length === 0 ? (
          <GlassCard>
            <p className="text-center text-muted-foreground py-8">
              No runs yet. Click "Run Pipeline" on the Overview page to start.
            </p>
          </GlassCard>
        ) : (
          runs?.map((run) => (
            <GlassCard key={run.id} hover>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div
                    className={cn(
                      "h-12 w-12 rounded-lg flex items-center justify-center flex-shrink-0",
                      run.status === "completed" && "bg-green-500/10",
                      run.status === "failed" && "bg-red-500/10",
                      run.status === "running" && "bg-yellow-500/10"
                    )}
                  >
                    {run.status === "completed" && (
                      <CheckCircle2 className="h-6 w-6 text-green-500" />
                    )}
                    {run.status === "failed" && (
                      <XCircle className="h-6 w-6 text-red-500" />
                    )}
                    {run.status === "running" && (
                      <Activity className="h-6 w-6 text-yellow-500 animate-pulse" />
                    )}
                  </div>

                  <div>
                    <p className="font-semibold">{run.run_id}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatRelativeTime(run.started_at)} · {formatDateTime(run.started_at)}
                    </p>
                  </div>
                </div>

                <div className="flex gap-6 flex-wrap">
                  <div className="text-left md:text-right">
                    <p className="text-sm text-muted-foreground">Accounts</p>
                    <p className="font-semibold tabular-nums">
                      {run.accounts_synced}
                    </p>
                  </div>
                  <div className="text-left md:text-right">
                    <p className="text-sm text-muted-foreground">Vendors</p>
                    <p className="font-semibold tabular-nums">
                      {run.vendors_synced}
                    </p>
                  </div>
                  <div className="text-left md:text-right">
                    <p className="text-sm text-muted-foreground">
                      Transactions
                    </p>
                    <p className="font-semibold tabular-nums">
                      {run.transactions_synced}
                    </p>
                  </div>
                  <div className="text-left md:text-right">
                    <p className="text-sm text-muted-foreground">Status</p>
                    <span
                      className={cn(
                        "inline-block px-2 py-1 rounded-full text-xs font-medium",
                        run.status === "completed" &&
                          "bg-green-500/10 text-green-600 dark:text-green-400",
                        run.status === "failed" &&
                          "bg-red-500/10 text-red-600 dark:text-red-400",
                        run.status === "running" &&
                          "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400"
                      )}
                    >
                      {run.status}
                    </span>
                  </div>
                </div>
              </div>

              {run.error_message && (
                <div className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                  <p className="text-sm font-medium text-red-600 dark:text-red-400 mb-1">
                    Error
                  </p>
                  <p className="text-sm text-red-600 dark:text-red-400">
                    {run.error_message}
                  </p>
                </div>
              )}
            </GlassCard>
          ))
        )}
      </div>
    </div>
  );
}
