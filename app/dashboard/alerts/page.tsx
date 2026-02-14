"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { GlassCard, GlassButton } from "@/components/ui/glass";
import { formatRelativeTime, cn } from "@/lib/utils";
import { AlertTriangle, XCircle, Info, Search, Filter } from "lucide-react";

type SeverityFilter = "all" | "error" | "warning" | "info";

export default function AlertsPage() {
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAlert, setSelectedAlert] = useState<any>(null);

  const { data: alerts, isLoading } = useQuery({
    queryKey: ["alerts"],
    queryFn: () => apiClient.getAlerts(),
  });

  const filteredAlerts = alerts?.filter((alert) => {
    const matchesSeverity =
      severityFilter === "all" || alert.severity === severityFilter;
    const matchesSearch =
      searchQuery === "" ||
      alert.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alert.rule_id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSeverity && matchesSearch;
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Alerts</h1>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <GlassCard key={i} className="h-20 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Alerts</h1>
        <p className="text-muted-foreground mt-1">
          Validation issues and data quality alerts
        </p>
      </div>

      {/* Filters */}
      <GlassCard>
        <div className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search alerts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-white/10 border border-white/15 focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          {/* Severity Filter */}
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Severity:</span>
            {(["all", "error", "warning", "info"] as const).map((severity) => (
              <button
                key={severity}
                onClick={() => setSeverityFilter(severity)}
                className={cn(
                  "px-3 py-1 rounded-full text-sm transition-all",
                  severityFilter === severity
                    ? "bg-primary text-primary-foreground"
                    : "bg-white/10 hover:bg-white/20"
                )}
              >
                {severity.charAt(0).toUpperCase() + severity.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </GlassCard>

      {/* Alerts List */}
      <div className="grid lg:grid-cols-2 gap-3">
        <div className="space-y-3">
          {filteredAlerts?.length === 0 ? (
            <GlassCard>
              <p className="text-center text-muted-foreground py-8">
                No alerts found
              </p>
            </GlassCard>
          ) : (
            filteredAlerts?.map((alert) => (
              <GlassCard
                key={alert.id}
                hover
                onClick={() => setSelectedAlert(alert)}
                className={cn(
                  "cursor-pointer transition-all",
                  selectedAlert?.id === alert.id && "ring-2 ring-primary"
                )}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      "h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0",
                      alert.severity === "error" && "bg-red-500/10",
                      alert.severity === "warning" && "bg-amber-500/10",
                      alert.severity === "info" && "bg-blue-500/10"
                    )}
                  >
                    {alert.severity === "error" && (
                      <XCircle className="h-5 w-5 text-red-500" />
                    )}
                    {alert.severity === "warning" && (
                      <AlertTriangle className="h-5 w-5 text-amber-500" />
                    )}
                    {alert.severity === "info" && (
                      <Info className="h-5 w-5 text-blue-500" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="font-medium line-clamp-2">{alert.message}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={cn(
                          "text-xs px-2 py-0.5 rounded-full",
                          alert.severity === "error" &&
                            "bg-red-500/10 text-red-600 dark:text-red-400",
                          alert.severity === "warning" &&
                            "bg-amber-500/10 text-amber-600 dark:text-amber-400",
                          alert.severity === "info" &&
                            "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                        )}
                      >
                        {alert.severity}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {alert.rule_id}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        · {formatRelativeTime(alert.created_at)}
                      </span>
                    </div>
                  </div>
                </div>
              </GlassCard>
            ))
          )}
        </div>

        {/* Alert Detail Panel */}
        <div className="lg:sticky lg:top-6 lg:self-start">
          {selectedAlert ? (
            <GlassCard>
              <h3 className="text-lg font-semibold mb-4">Alert Details</h3>

              <div className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Message</p>
                  <p className="font-medium">{selectedAlert.message}</p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-1">Severity</p>
                  <span
                    className={cn(
                      "inline-block px-3 py-1 rounded-full text-sm font-medium",
                      selectedAlert.severity === "error" &&
                        "bg-red-500/10 text-red-600 dark:text-red-400",
                      selectedAlert.severity === "warning" &&
                        "bg-amber-500/10 text-amber-600 dark:text-amber-400",
                      selectedAlert.severity === "info" &&
                        "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                    )}
                  >
                    {selectedAlert.severity}
                  </span>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-1">Rule</p>
                  <p className="font-mono text-sm">{selectedAlert.rule_id}</p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    Entity Type
                  </p>
                  <p>{selectedAlert.entity_type}</p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    Entity ID
                  </p>
                  <p className="font-mono text-sm">{selectedAlert.entity_id}</p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-1">Created</p>
                  <p>{formatRelativeTime(selectedAlert.created_at)}</p>
                </div>

                <div className="pt-4 border-t border-white/10">
                  <p className="text-sm text-muted-foreground mb-2">
                    Suggested Action
                  </p>
                  <p className="text-sm">
                    {selectedAlert.severity === "error" &&
                      "Review and correct this data issue before proceeding."}
                    {selectedAlert.severity === "warning" &&
                      "Review this item and verify it's correct."}
                    {selectedAlert.severity === "info" &&
                      "This is informational - no action required unless you want to improve data quality."}
                  </p>
                </div>
              </div>
            </GlassCard>
          ) : (
            <GlassCard>
              <p className="text-center text-muted-foreground py-12">
                Select an alert to view details
              </p>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
}
