"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { GlassCard } from "@/components/ui/glass";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { CheckCircle2, XCircle, AlertCircle, TrendingUp } from "lucide-react";

type MatchStatusFilter = "all" | "matched" | "unmatched" | "needs_review";

export default function ReconciliationPage() {
  const [statusFilter, setStatusFilter] =
    useState<MatchStatusFilter>("all");
  const [selectedItem, setSelectedItem] = useState<any>(null);

  const { data: reconciliation, isLoading } = useQuery({
    queryKey: ["reconciliation"],
    queryFn: () => apiClient.getReconciliation(),
  });

  const filteredItems = reconciliation?.filter(
    (item) => statusFilter === "all" || item.match_status === statusFilter
  );

  const stats = {
    matched: reconciliation?.filter((i) => i.match_status === "matched").length || 0,
    unmatched: reconciliation?.filter((i) => i.match_status === "unmatched").length || 0,
    needs_review: reconciliation?.filter((i) => i.match_status === "needs_review").length || 0,
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Reconciliation</h1>
        <div className="grid md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <GlassCard key={i} className="h-24 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Reconciliation</h1>
        <p className="text-muted-foreground mt-1">
          Bank statement matching and reconciliation
        </p>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        <GlassCard>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Matched</p>
              <p className="text-2xl font-bold tabular-nums">{stats.matched}</p>
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-red-500/10 flex items-center justify-center">
              <XCircle className="h-5 w-5 text-red-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Unmatched</p>
              <p className="text-2xl font-bold tabular-nums">{stats.unmatched}</p>
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
              <AlertCircle className="h-5 w-5 text-amber-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Needs Review</p>
              <p className="text-2xl font-bold tabular-nums">
                {stats.needs_review}
              </p>
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-blue-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Match Rate</p>
              <p className="text-2xl font-bold tabular-nums">
                {reconciliation?.length
                  ? Math.round((stats.matched / reconciliation.length) * 100)
                  : 0}
                %
              </p>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {(["all", "matched", "unmatched", "needs_review"] as const).map(
          (status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-medium transition-all",
                statusFilter === status
                  ? "bg-primary text-primary-foreground"
                  : "bg-white/10 hover:bg-white/20"
              )}
            >
              {status.replace("_", " ").charAt(0).toUpperCase() +
                status.replace("_", " ").slice(1)}
            </button>
          )
        )}
      </div>

      {/* Two-Panel Layout */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left: Bank Transactions */}
        <div>
          <GlassCard>
            <h3 className="text-lg font-semibold mb-4">
              Bank Transactions ({filteredItems?.length || 0})
            </h3>

            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {filteredItems?.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No transactions found
                </p>
              ) : (
                filteredItems?.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setSelectedItem(item)}
                    className={cn(
                      "p-3 rounded-lg transition-all cursor-pointer",
                      "hover:bg-white/10",
                      selectedItem?.id === item.id && "bg-white/15 ring-2 ring-primary"
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium line-clamp-1">
                          {item.bank_description}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(item.bank_date)}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p
                          className={cn(
                            "font-semibold tabular-nums",
                            item.bank_amount < 0
                              ? "text-red-500"
                              : "text-green-500"
                          )}
                        >
                          {formatCurrency(item.bank_amount)}
                        </p>
                        <span
                          className={cn(
                            "text-xs px-2 py-0.5 rounded-full inline-block",
                            item.match_status === "matched" &&
                              "bg-green-500/10 text-green-600 dark:text-green-400",
                            item.match_status === "unmatched" &&
                              "bg-red-500/10 text-red-600 dark:text-red-400",
                            item.match_status === "needs_review" &&
                              "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                          )}
                        >
                          {item.match_status.replace("_", " ")}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </GlassCard>
        </div>

        {/* Right: Ledger Match */}
        <div className="lg:sticky lg:top-6 lg:self-start">
          <GlassCard>
            <h3 className="text-lg font-semibold mb-4">QuickBooks Ledger</h3>

            {!selectedItem ? (
              <p className="text-center text-muted-foreground py-12">
                Select a bank transaction to view details
              </p>
            ) : selectedItem.match_status === "unmatched" ? (
              <div className="text-center py-12">
                <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                <p className="font-medium mb-2">No Match Found</p>
                <p className="text-sm text-muted-foreground">
                  {selectedItem.reason || "No matching transaction in QuickBooks"}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Match Status Badge */}
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "px-3 py-1 rounded-full text-sm font-medium",
                      selectedItem.match_status === "matched" &&
                        "bg-green-500/10 text-green-600 dark:text-green-400",
                      selectedItem.match_status === "needs_review" &&
                        "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                    )}
                  >
                    {selectedItem.match_status === "matched"
                      ? "✓ Matched"
                      : "⚠ Needs Review"}
                  </span>
                  {selectedItem.date_diff_days !== null && (
                    <span className="text-sm text-muted-foreground">
                      {selectedItem.date_diff_days === 0
                        ? "Same day"
                        : `${Math.abs(selectedItem.date_diff_days)} day${
                            Math.abs(selectedItem.date_diff_days) > 1 ? "s" : ""
                          } ${selectedItem.date_diff_days > 0 ? "later" : "earlier"}`}
                    </span>
                  )}
                </div>

                {/* Ledger Transaction Details */}
                <div className="p-4 rounded-lg bg-green-500/5 border border-green-500/20">
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">
                        Description
                      </p>
                      <p className="font-medium">
                        {selectedItem.ledger_description ||
                          selectedItem.bank_description}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">
                          Date
                        </p>
                        <p className="font-medium">
                          {formatDate(
                            selectedItem.ledger_date || selectedItem.bank_date
                          )}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">
                          Amount
                        </p>
                        <p
                          className={cn(
                            "font-semibold tabular-nums",
                            (selectedItem.ledger_amount || selectedItem.bank_amount) < 0
                              ? "text-red-500"
                              : "text-green-500"
                          )}
                        >
                          {formatCurrency(
                            selectedItem.ledger_amount || selectedItem.bank_amount
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Match Reason */}
                {selectedItem.reason && (
                  <div className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/20">
                    <p className="text-sm text-muted-foreground mb-1">
                      Match Reason
                    </p>
                    <p className="text-sm">{selectedItem.reason}</p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="pt-4 border-t border-white/10 flex gap-2">
                  <button className="flex-1 px-4 py-2 rounded-lg bg-green-500/10 hover:bg-green-500/20 text-green-600 dark:text-green-400 font-medium text-sm transition-all">
                    Mark Resolved
                  </button>
                  <button className="flex-1 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 font-medium text-sm transition-all">
                    Ignore
                  </button>
                </div>
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
