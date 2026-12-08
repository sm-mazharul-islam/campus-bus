"use client";

import React, { useSyncExternalStore } from "react";
import { useTheme } from "./theme-context";
import { Sun, Moon, Sparkles } from "lucide-react";

interface ThemeToggleProps {
  className?: string;
  variant?: "pill" | "compact";
}

const emptySubscribe = () => () => {};

export default function ThemeToggle({ className = "", variant = "pill" }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  if (!mounted) {
    // Avoid SSR hydration layout shift with a placeholder of matching dimensions
    return (
      <div
        className={`h-9 ${
          variant === "compact" ? "w-9" : "w-28"
        } rounded-xl border animate-pulse ${className}`}
        style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-color)" }}
        aria-hidden="true"
      />
    );
  }

  const isDark = theme === "dark";

  return (
    <button
      id="theme-toggle-btn"
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? "Light" : "Dark"} mode`}
      title={`Switch to ${isDark ? "Light" : "Dark"} mode`}
      className={`group relative flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all duration-300 select-none cursor-pointer overflow-hidden active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/50 ${
        isDark
          ? "bg-slate-900/80 hover:bg-slate-800/90 border-[#D4AF37]/35 text-slate-200 shadow-[0_0_15px_rgba(212,175,55,0.2)] hover:border-[#D4AF37]/60"
          : "bg-white/95 hover:bg-white border-[#003087]/25 text-slate-900 shadow-[0_4px_16px_rgba(0,48,135,0.12)] hover:border-[#003087]/50"
      } ${className}`}
    >
      {/* Ambient background glow sweep on hover */}
      <div
        className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none ${
          isDark
            ? "bg-gradient-to-r from-transparent via-[#D4AF37]/10 to-transparent"
            : "bg-gradient-to-r from-transparent via-[#003087]/8 to-transparent"
        }`}
      />

      {/* Animated Icon Container */}
      <div className="relative w-4 h-4 flex items-center justify-center shrink-0">
        {isDark ? (
          <div className="relative flex items-center justify-center transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110">
            <Moon className="h-4 w-4 text-[#D4AF37] fill-[#D4AF37]/30" />
            <Sparkles className="h-2 w-2 text-amber-300 absolute -top-1 -right-1 animate-pulse" />
          </div>
        ) : (
          <div className="relative flex items-center justify-center transition-transform duration-500 group-hover:rotate-90 group-hover:scale-110">
            <Sun className="h-4 w-4 text-amber-500 fill-amber-400/40" />
          </div>
        )}
      </div>

      {/* Pill Text Label (if variant is pill) */}
      {variant === "pill" && (
        <div className="flex items-center gap-1.5 text-xs font-bold tracking-tight">
          <span
            className={`transition-colors duration-200 ${
              isDark ? "text-slate-200 group-hover:text-white" : "text-slate-800 group-hover:text-[#003087]"
            }`}
          >
            {isDark ? "Dark" : "Light"}
          </span>
          <span
            className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
              isDark ? "bg-[#D4AF37] shadow-[0_0_6px_#D4AF37]" : "bg-[#003087] shadow-[0_0_6px_#003087]"
            }`}
          />
        </div>
      )}
    </button>
  );
}
