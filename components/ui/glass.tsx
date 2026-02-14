import React from "react";
import { cn } from "@/lib/utils";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

export function GlassCard({ children, className, hover = false, onClick }: GlassCardProps) {
  return (
    <div
      className={cn(
        "glass-effect rounded-2xl border border-white/15 p-6",
        "bg-white/8 backdrop-blur-glass shadow-glass",
        "transition-all duration-200",
        hover && "hover:bg-white/12 hover:shadow-glass-lg cursor-pointer",
        onClick && "active:scale-[0.98]",
        className
      )}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

interface GlassPanelProps {
  children: React.ReactNode;
  className?: string;
}

export function GlassPanel({ children, className }: GlassPanelProps) {
  return (
    <div
      className={cn(
        "glass-effect rounded-3xl border border-white/15 p-8",
        "bg-white/8 backdrop-blur-glass shadow-glass-lg",
        className
      )}
    >
      {children}
    </div>
  );
}

interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "primary" | "destructive";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
}

export function GlassButton({
  variant = "default",
  size = "md",
  children,
  className,
  disabled,
  ...props
}: GlassButtonProps) {
  return (
    <button
      className={cn(
        "glass-effect rounded-full border border-white/15 font-medium",
        "bg-white/8 backdrop-blur-glass shadow-glass",
        "transition-all duration-200",
        "hover:bg-white/16 hover:shadow-glass-lg",
        "active:scale-[0.98]",
        "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white/8",
        {
          "px-4 py-2 text-sm": size === "sm",
          "px-6 py-2.5 text-base": size === "md",
          "px-8 py-3 text-lg": size === "lg",
        },
        variant === "primary" && "bg-primary/90 text-primary-foreground border-primary/20 hover:bg-primary",
        variant === "destructive" && "bg-destructive/90 text-destructive-foreground border-destructive/20 hover:bg-destructive",
        className
      )}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
