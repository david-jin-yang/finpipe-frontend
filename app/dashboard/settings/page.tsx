"use client";

import { useState, useEffect } from "react";
import { GlassCard, GlassButton } from "@/components/ui/glass";
import { apiClient } from "@/lib/api";
import { Settings as SettingsIcon, Moon, Sun } from "lucide-react";

export default function SettingsPage() {
  const [demoMode, setDemoMode] = useState(false);
  const [reduceTransparency, setReduceTransparency] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    // Load settings from localStorage
    setDemoMode(apiClient.isDemoMode());
    setReduceTransparency(localStorage.getItem("reduceTransparency") === "true");
    setDarkMode(document.documentElement.classList.contains("dark"));
  }, []);

  const toggleDemoMode = () => {
    const newValue = !demoMode;
    setDemoMode(newValue);
    apiClient.setDemoMode(newValue);
  };

  const toggleReduceTransparency = () => {
    const newValue = !reduceTransparency;
    setReduceTransparency(newValue);
    localStorage.setItem("reduceTransparency", newValue.toString());
    if (newValue) {
      document.body.classList.add("reduce-transparency");
    } else {
      document.body.classList.remove("reduce-transparency");
    }
  };

  const toggleDarkMode = () => {
    const newValue = !darkMode;
    setDarkMode(newValue);
    if (newValue) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  return (
    <div className="max-w-4xl space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <SettingsIcon className="h-8 w-8" />
        <div>
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground mt-1">
            Configure your FinPipe experience
          </p>
        </div>
      </div>

      {/* Data Source */}
      <GlassCard>
        <h2 className="text-xl font-semibold mb-4">Data Source</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Demo Mode</p>
              <p className="text-sm text-muted-foreground">
                Use mock data instead of connecting to backend
              </p>
            </div>
            <button
              onClick={toggleDemoMode}
              className={cn(
                "relative w-14 h-8 rounded-full transition-colors duration-200",
                demoMode ? "bg-primary" : "bg-white/10"
              )}
            >
              <div
                className={cn(
                  "absolute top-1 w-6 h-6 rounded-full bg-white shadow-sm transition-transform duration-200",
                  demoMode ? "translate-x-7" : "translate-x-1"
                )}
              />
            </button>
          </div>

          {demoMode && (
            <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <p className="text-sm text-blue-600 dark:text-blue-400">
                Demo mode is enabled. All data is mocked and no API requests will
                be made.
              </p>
            </div>
          )}
        </div>
      </GlassCard>

      {/* Appearance */}
      <GlassCard>
        <h2 className="text-xl font-semibold mb-4">Appearance</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Dark Mode</p>
              <p className="text-sm text-muted-foreground">
                Switch between light and dark themes
              </p>
            </div>
            <button
              onClick={toggleDarkMode}
              className={cn(
                "relative w-14 h-8 rounded-full transition-colors duration-200",
                darkMode ? "bg-primary" : "bg-white/10"
              )}
            >
              <div
                className={cn(
                  "absolute top-1 w-6 h-6 rounded-full bg-white shadow-sm transition-transform duration-200 flex items-center justify-center",
                  darkMode ? "translate-x-7" : "translate-x-1"
                )}
              >
                {darkMode ? (
                  <Moon className="h-4 w-4 text-primary" />
                ) : (
                  <Sun className="h-4 w-4 text-amber-500" />
                )}
              </div>
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Reduce Transparency</p>
              <p className="text-sm text-muted-foreground">
                Replace glass effects with solid backgrounds
              </p>
            </div>
            <button
              onClick={toggleReduceTransparency}
              className={cn(
                "relative w-14 h-8 rounded-full transition-colors duration-200",
                reduceTransparency ? "bg-primary" : "bg-white/10"
              )}
            >
              <div
                className={cn(
                  "absolute top-1 w-6 h-6 rounded-full bg-white shadow-sm transition-transform duration-200",
                  reduceTransparency ? "translate-x-7" : "translate-x-1"
                )}
              />
            </button>
          </div>
        </div>
      </GlassCard>

      {/* API Configuration */}
      <GlassCard>
        <h2 className="text-xl font-semibold mb-4">API Configuration</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Backend URL
            </label>
            <input
              type="text"
              value={process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}
              disabled
              className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/15 text-muted-foreground"
            />
            <p className="text-sm text-muted-foreground mt-2">
              Set via NEXT_PUBLIC_API_URL environment variable
            </p>
          </div>
        </div>
      </GlassCard>

      {/* About */}
      <GlassCard>
        <h2 className="text-xl font-semibold mb-4">About</h2>
        <div className="space-y-2 text-sm text-muted-foreground">
          <p>
            <span className="font-medium text-foreground">Version:</span> 0.1.0
          </p>
          <p>
            <span className="font-medium text-foreground">Framework:</span>{" "}
            Next.js 14
          </p>
          <p>
            <span className="font-medium text-foreground">License:</span> MIT
          </p>
        </div>
      </GlassCard>
    </div>
  );
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(" ");
}
