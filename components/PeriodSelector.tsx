"use client";

import { useState } from "react";
import { GlassCard } from "./ui/glass";
import { Calendar, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type PeriodType = "month" | "quarter" | "year";

interface PeriodSelectorProps {
  value: string;
  type: PeriodType;
  onPeriodChange: (period: string, type: PeriodType) => void;
}

export function PeriodSelector({ value, type, onPeriodChange }: PeriodSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const quarters = ["Q1", "Q2", "Q3", "Q4"];

  const formatDisplay = () => {
    if (type === "month") {
      const [year, month] = value.split("-");
      return `${months[parseInt(month) - 1]} ${year}`;
    }
    if (type === "quarter") {
      return value; // e.g. "Q1 2024"
    }
    return value; // year e.g. "2024"
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Period Type Selector */}
      <div className="flex gap-1 bg-white/5 p-1 rounded-lg">
        {(["month", "quarter", "year"] as const).map((t) => (
          <button
            key={t}
            onClick={() => {
              const newValue = t === "month" ? `${currentYear}-01` :
                               t === "quarter" ? `Q1 ${currentYear}` :
                               `${currentYear}`;
              onPeriodChange(newValue, t);
            }}
            className={cn(
              "px-3 py-1.5 rounded-md text-sm font-medium transition-all",
              type === t
                ? "bg-primary text-primary-foreground shadow-sm"
                : "hover:bg-white/10"
            )}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* Period Value Selector */}
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 transition-all"
        >
          <Calendar className="h-4 w-4" />
          <span className="font-medium">{formatDisplay()}</span>
          <ChevronDown className="h-4 w-4" />
        </button>

        {isOpen && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setIsOpen(false)}
            />
            <div className="absolute top-full mt-2 right-0 z-20 min-w-[200px]">
              <GlassCard className="max-h-64 overflow-y-auto p-2">
                {type === "month" && (
                  <div className="space-y-1">
                    {years.map((year) => (
                      <div key={year}>
                        <p className="px-3 py-2 text-xs font-semibold text-muted-foreground">
                          {year}
                        </p>
                        {months.map((month, idx) => {
                          const monthValue = `${year}-${String(idx + 1).padStart(2, "0")}`;
                          return (
                            <button
                              key={monthValue}
                              onClick={() => {
                                onPeriodChange(monthValue, "month");
                                setIsOpen(false);
                              }}
                              className={cn(
                                "w-full text-left px-3 py-2 rounded-md text-sm transition-all",
                                value === monthValue
                                  ? "bg-primary/20 font-medium"
                                  : "hover:bg-white/10"
                              )}
                            >
                              {month}
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                )}

                {type === "quarter" && (
                  <div className="space-y-1">
                    {years.map((year) => (
                      <div key={year}>
                        <p className="px-3 py-2 text-xs font-semibold text-muted-foreground">
                          {year}
                        </p>
                        {quarters.map((q) => {
                          const qValue = `${q} ${year}`;
                          return (
                            <button
                              key={qValue}
                              onClick={() => {
                                onPeriodChange(qValue, "quarter");
                                setIsOpen(false);
                              }}
                              className={cn(
                                "w-full text-left px-3 py-2 rounded-md text-sm transition-all",
                                value === qValue
                                  ? "bg-primary/20 font-medium"
                                  : "hover:bg-white/10"
                              )}
                            >
                              {q}
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                )}

                {type === "year" && (
                  <div className="space-y-1">
                    {years.map((year) => {
                      const yearValue = `${year}`;
                      return (
                        <button
                          key={yearValue}
                          onClick={() => {
                            onPeriodChange(yearValue, "year");
                            setIsOpen(false);
                          }}
                          className={cn(
                            "w-full text-left px-3 py-2 rounded-md text-sm transition-all",
                            value === yearValue
                              ? "bg-primary/20 font-medium"
                              : "hover:bg-white/10"
                          )}
                        >
                          {year}
                        </button>
                      );
                    })}
                  </div>
                )}
              </GlassCard>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
