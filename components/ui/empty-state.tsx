"use client";

import { GlassCard } from "./glass";
import { Database, Upload, FileQuestion } from "lucide-react";
import Link from "next/link";

interface EmptyStateProps {
  type: "no-data" | "no-uploads" | "no-period-data";
  title?: string;
  description?: string;
  action?: {
    label: string;
    href: string;
  };
}

export function EmptyState({ type, title, description, action }: EmptyStateProps) {
  const defaults = {
    "no-data": {
      icon: Database,
      title: title || "No Data Available",
      description: description || "Upload CSV files to start analyzing your financial data.",
      action: action || { label: "Go to Uploads", href: "/dashboard/uploads" },
    },
    "no-uploads": {
      icon: Upload,
      title: title || "No Files Uploaded",
      description: description || "Upload your first bank statement CSV to begin.",
      action: action || { label: "Upload File", href: "/dashboard/uploads" },
    },
    "no-period-data": {
      icon: FileQuestion,
      title: title || "No Data for This Period",
      description: description || "Upload data for this time period to view results.",
      action: action || { label: "Upload More Files", href: "/dashboard/uploads" },
    },
  };

  const config = defaults[type];
  const Icon = config.icon;

  return (
    <GlassCard className="text-center py-16">
      <Icon className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
      <h3 className="text-xl font-semibold mb-2">{config.title}</h3>
      <p className="text-muted-foreground mb-6 max-w-md mx-auto">
        {config.description}
      </p>
      {config.action && (
        <Link
          href={config.action.href}
          className="inline-block px-6 py-2.5 rounded-full bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity"
        >
          {config.action.label}
        </Link>
      )}
    </GlassCard>
  );
}
