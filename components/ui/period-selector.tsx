"use client";

import { GlassCard } from "./glass";
import { Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

export type PeriodType = "month" | "quarter" | "year";

interface PeriodSelectorProps {
  periodType: PeriodType;
  periodValue: string;
  onPeriodTypeChange: (type: PeriodType) => void;
  onPeriodValueChange: (value: string) => void;
  availablePeriods: string[];
  className?: string;
}

export function PeriodSelector({
  periodType,
  periodValue,
  onPeriodTypeChange,
  onPeriodValueChange,
  availablePeriods,
  className,
}: PeriodSelectorProps) {
  return (
    <div className={cn("flex items-center gap-3 flex-wrap", className)}>
      <Calendar className="h-5 w-5 text-muted-foreground" />
      
      {/* Period Type Selector */}
      <div className="flex gap-1 bg-white/5 rounded-lg p-1">
        {(["month", "quarter", "year"] as const).map((type) => (
          <button
            key={type}
            onClick={() => onPeriodTypeChange(type)}
            className={cn(
              "px-3 py-1.5 rounded-md text-sm font-medium transition-all",
              periodType === type
                ? "bg-primary text-primary-foreground shadow-sm"
                : "hover:bg-white/10"
            )}
          >
            {type.charAt(0).toUpperCase() + type.slice(1)}
          </button>
        ))}
      </div>

      {/* Period Value Selector */}
      {availablePeriods.length > 0 ? (
        <select
          value={periodValue}
          onChange={(e) => onPeriodValueChange(e.target.value)}
          className="px-4 py-2 rounded-lg bg-white/10 border border-white/15 focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer"
        >
          {availablePeriods.map((period) => (
            <option key={period} value={period} className="bg-gray-900">
              {period}
            </option>
          ))}
        </select>
      ) : (
        <div className="px-4 py-2 rounded-lg bg-white/5 text-muted-foreground text-sm">
          No data available
        </div>
      )}
    </div>
  );
}
