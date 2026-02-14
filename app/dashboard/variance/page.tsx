"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { GlassCard } from "@/components/ui/glass";
import { formatCurrency, cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus, AlertCircle } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { PeriodSelector, PeriodType } from "@/components/PeriodSelector";

export default function VariancePage() {
  const [period, setPeriod] = useState("2024-02");
  const [periodType, setPeriodType] = useState<PeriodType>("month");

  const { data: variance, isLoading } = useQuery({
    queryKey: ["variance", period, periodType],
    queryFn: () => apiClient.getVariance(undefined, period, periodType),
  });

  const handlePeriodChange = (newPeriod: string, newType: PeriodType) => {
    setPeriod(newPeriod);
    setPeriodType(newType);
  };

  // Check if any budgets exist
  const hasBudgets = variance?.some(item => item.budget !== null);

  // Calculate totals
  const totalBudget = variance?.reduce((sum, item) => sum + (item.budget || 0), 0) || 0;
  const totalActual = variance?.reduce((sum, item) => sum + item.actual, 0) || 0;
  const totalVariance = hasBudgets ? totalActual - totalBudget : null;
  const totalVariancePct = hasBudgets && totalBudget > 0 
    ? ((totalVariance! / totalBudget) * 100).toFixed(1) 
    : null;

  const chartData = variance?.map((item) => ({
    name: item.classification.charAt(0).toUpperCase() + item.classification.slice(1),
    Budget: item.budget || 0,
    Actual: item.actual,
  }));

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Variance Analysis</h1>
        <GlassCard className="h-96 animate-pulse" />
      </div>
    );
  }

  // No data state
  if (!variance || variance.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold">Variance Analysis</h1>
            <p className="text-muted-foreground mt-1">
              Budget vs actual spending by classification
            </p>
          </div>
          <PeriodSelector
            value={period}
            type={periodType}
            onPeriodChange={handlePeriodChange}
          />
        </div>

        <GlassCard className="text-center py-16">
          <AlertCircle className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-xl font-semibold mb-2">No Data for This Period</h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            Upload transaction data for {period} to view variance analysis.
          </p>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Period Selector */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold">Variance Analysis</h1>
          <p className="text-muted-foreground mt-1">
            Budget vs actual spending by classification
          </p>
        </div>
        <PeriodSelector
          value={period}
          type={periodType}
          onPeriodChange={handlePeriodChange}
        />
      </div>

      {/* No Budget Warning */}
      {!hasBudgets && (
        <GlassCard className="border-amber-500/20 bg-amber-500/5">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-amber-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-amber-600 dark:text-amber-400">
                No Budget Data Available
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Budget information has not been configured for this period. Only actual spending is shown below.
              </p>
            </div>
          </div>
        </GlassCard>
      )}

      {/* Summary Cards */}
      {hasBudgets ? (
        <div className="grid md:grid-cols-3 gap-4">
          <GlassCard>
            <p className="text-sm text-muted-foreground mb-1">Total Budget</p>
            <p className="text-2xl font-bold tabular-nums">
              {formatCurrency(totalBudget)}
            </p>
          </GlassCard>

          <GlassCard>
            <p className="text-sm text-muted-foreground mb-1">Total Actual</p>
            <p className="text-2xl font-bold tabular-nums">
              {formatCurrency(totalActual)}
            </p>
          </GlassCard>

          <GlassCard>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  Total Variance
                </p>
                <p
                  className={cn(
                    "text-2xl font-bold tabular-nums",
                    totalVariance! > 0 && "text-red-500",
                    totalVariance! < 0 && "text-green-500"
                  )}
                >
                  {formatCurrency(totalVariance!)}
                </p>
              </div>
              <div
                className={cn(
                  "h-12 w-12 rounded-lg flex items-center justify-center",
                  totalVariance! > 0 && "bg-red-500/10",
                  totalVariance! < 0 && "bg-green-500/10",
                  totalVariance === 0 && "bg-gray-500/10"
                )}
              >
                {totalVariance! > 0 && (
                  <TrendingUp className="h-6 w-6 text-red-500" />
                )}
                {totalVariance! < 0 && (
                  <TrendingDown className="h-6 w-6 text-green-500" />
                )}
                {totalVariance === 0 && (
                  <Minus className="h-6 w-6 text-gray-500" />
                )}
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              {parseFloat(totalVariancePct!) > 0 ? "+" : ""}
              {totalVariancePct}% vs budget
            </p>
          </GlassCard>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          <GlassCard>
            <p className="text-sm text-muted-foreground mb-1">Total Actual Spending</p>
            <p className="text-2xl font-bold tabular-nums">
              {formatCurrency(totalActual)}
            </p>
          </GlassCard>
          <GlassCard>
            <p className="text-sm text-muted-foreground mb-1">Period</p>
            <p className="text-2xl font-bold">
              {periodType === "month" && new Date(period + "-01").toLocaleDateString("en-US", { month: "long", year: "numeric" })}
              {periodType === "quarter" && period}
              {periodType === "year" && period}
            </p>
          </GlassCard>
        </div>
      )}

      {/* Chart */}
      <GlassCard>
        <h3 className="text-lg font-semibold mb-4">
          {hasBudgets ? "Budget vs Actual" : "Actual Spending by Classification"}
        </h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
              <XAxis dataKey="name" />
              <YAxis
                tickFormatter={(value) =>
                  `$${(value / 1000).toFixed(0)}k`
                }
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(0, 0, 0, 0.8)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  borderRadius: "8px",
                }}
                formatter={(value: any) => formatCurrency(value)}
              />
              <Legend />
              {hasBudgets && <Bar dataKey="Budget" fill="#3b82f6" radius={[4, 4, 0, 0]} />}
              <Bar dataKey="Actual" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      {/* Detailed Table */}
      <GlassCard>
        <h3 className="text-lg font-semibold mb-4">Detailed Breakdown</h3>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Classification
                </th>
                {hasBudgets && (
                  <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
                    Budget
                  </th>
                )}
                <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
                  Actual
                </th>
                {hasBudgets && (
                  <>
                    <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
                      Variance $
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
                      Variance %
                    </th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-muted-foreground">
                      Status
                    </th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {variance?.map((item, index) => (
                <tr
                  key={item.classification}
                  className={cn(
                    "border-b border-white/5 hover:bg-white/5 transition-colors",
                    index === variance.length - 1 && "border-b-0"
                  )}
                >
                  <td className="py-4 px-4 font-medium">
                    {item.classification.charAt(0).toUpperCase() +
                      item.classification.slice(1)}
                  </td>
                  {hasBudgets && (
                    <td className="py-4 px-4 text-right tabular-nums">
                      {item.budget ? formatCurrency(item.budget) : "—"}
                    </td>
                  )}
                  <td className="py-4 px-4 text-right tabular-nums font-medium">
                    {formatCurrency(item.actual)}
                  </td>
                  {hasBudgets && item.budget && (
                    <>
                      <td
                        className={cn(
                          "py-4 px-4 text-right tabular-nums font-semibold",
                          item.variance! > 0 && "text-red-500",
                          item.variance! < 0 && "text-green-500"
                        )}
                      >
                        {item.variance! > 0 ? "+" : ""}
                        {formatCurrency(item.variance!)}
                      </td>
                      <td
                        className={cn(
                          "py-4 px-4 text-right tabular-nums font-semibold",
                          item.variance_pct! > 0 && "text-red-500",
                          item.variance_pct! < 0 && "text-green-500"
                        )}
                      >
                        {item.variance_pct! > 0 ? "+" : ""}
                        {item.variance_pct!.toFixed(1)}%
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium",
                            Math.abs(item.variance_pct!) < 5 &&
                              "bg-green-500/10 text-green-600 dark:text-green-400",
                            Math.abs(item.variance_pct!) >= 5 &&
                              Math.abs(item.variance_pct!) < 15 &&
                              "bg-amber-500/10 text-amber-600 dark:text-amber-400",
                            Math.abs(item.variance_pct!) >= 15 &&
                              "bg-red-500/10 text-red-600 dark:text-red-400"
                          )}
                        >
                          {Math.abs(item.variance_pct!) < 5 && "On Track"}
                          {Math.abs(item.variance_pct!) >= 5 &&
                            Math.abs(item.variance_pct!) < 15 &&
                            "Warning"}
                          {Math.abs(item.variance_pct!) >= 15 && "Over Budget"}
                        </span>
                      </td>
                    </>
                  )}
                  {hasBudgets && !item.budget && (
                    <>
                      <td className="py-4 px-4 text-right text-muted-foreground">—</td>
                      <td className="py-4 px-4 text-right text-muted-foreground">—</td>
                      <td className="py-4 px-4 text-center text-muted-foreground text-xs">No budget</td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Insights - only show if budgets exist */}
      {hasBudgets && (
        <GlassCard>
          <h3 className="text-lg font-semibold mb-3">Insights</h3>
          <div className="space-y-2">
            {variance?.filter(item => item.budget && Math.abs(item.variance_pct!) >= 5).map((item) => (
              <div
                key={item.classification}
                className={cn(
                  "p-3 rounded-lg",
                  item.variance! > 0
                    ? "bg-red-500/10 border border-red-500/20"
                    : "bg-green-500/10 border border-green-500/20"
                )}
              >
                <p className="text-sm font-medium">
                  {item.classification.charAt(0).toUpperCase() +
                    item.classification.slice(1)}{" "}
                  is{" "}
                  {item.variance! > 0 ? (
                    <span className="text-red-600 dark:text-red-400">
                      over budget
                    </span>
                  ) : (
                    <span className="text-green-600 dark:text-green-400">
                      under budget
                    </span>
                  )}{" "}
                  by {Math.abs(item.variance_pct!).toFixed(1)}% (
                  {formatCurrency(Math.abs(item.variance!))})
                </p>
              </div>
            ))}
            {variance?.every(item => !item.budget || Math.abs(item.variance_pct!) < 5) && (
              <p className="text-sm text-muted-foreground text-center py-4">
                All categories are within 5% of budget targets
              </p>
            )}
          </div>
        </GlassCard>
      )}
    </div>
  );
}
