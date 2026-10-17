"use client";

import React from "react";
import { Loader2 } from "lucide-react";

interface LoginQuickChipsProps {
  loading: boolean;
  activeQuickAccount: string | null;
  onQuickLogin: (email: string, pass: string, label: string) => Promise<void>;
}

export default function LoginQuickChips({
  loading,
  activeQuickAccount,
  onQuickLogin,
}: LoginQuickChipsProps) {
  return (
    <div className="flex flex-col gap-2 pt-2 border-t border-white/5">
      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider text-center">
        Quick One-Click Test Accounts
      </span>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[10px]">
        <button
          type="button"
          disabled={loading}
          onClick={() => onQuickLogin("driver1@campusbus.com", "driver123", "Driver 1")}
          className="px-2 py-2 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-[#D4AF37]/30 text-amber-300 font-bold transition-all text-center flex items-center justify-center gap-1 disabled:opacity-50"
        >
          {loading && activeQuickAccount === "Driver 1" ? (
            <Loader2 className="h-3 w-3 animate-spin text-amber-300" />
          ) : (
            <span>🚍 Driver 1 (Bus 12)</span>
          )}
        </button>

        <button
          type="button"
          disabled={loading}
          onClick={() => onQuickLogin("driver2@campusbus.com", "driver123", "Driver 2")}
          className="px-2 py-2 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-sky-400/30 text-sky-300 font-bold transition-all text-center flex items-center justify-center gap-1 disabled:opacity-50"
        >
          {loading && activeQuickAccount === "Driver 2" ? (
            <Loader2 className="h-3 w-3 animate-spin text-sky-300" />
          ) : (
            <span>🚍 Driver 2 (Bus 07)</span>
          )}
        </button>

        <button
          type="button"
          disabled={loading}
          onClick={() => onQuickLogin("driver3@campusbus.com", "driver123", "Driver 3")}
          className="px-2 py-2 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-emerald-400/30 text-emerald-300 font-bold transition-all text-center flex items-center justify-center gap-1 disabled:opacity-50"
        >
          {loading && activeQuickAccount === "Driver 3" ? (
            <Loader2 className="h-3 w-3 animate-spin text-emerald-300" />
          ) : (
            <span>🚍 Driver 3 (Bus 99)</span>
          )}
        </button>

        <button
          type="button"
          disabled={loading}
          onClick={() => onQuickLogin("student@campusbus.com", "student123", "Student")}
          className="px-2 py-2 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-white/10 text-slate-200 font-bold transition-all text-center flex items-center justify-center gap-1 disabled:opacity-50"
        >
          {loading && activeQuickAccount === "Student" ? (
            <Loader2 className="h-3 w-3 animate-spin text-white" />
          ) : (
            <span>🎓 Student Sadia</span>
          )}
        </button>

        <button
          type="button"
          disabled={loading}
          onClick={() => onQuickLogin("admin@campusbus.com", "admin123", "Admin")}
          className="px-2 py-2 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-purple-400/30 text-purple-300 font-bold transition-all text-center col-span-2 sm:col-span-2 flex items-center justify-center gap-1 disabled:opacity-50"
        >
          {loading && activeQuickAccount === "Admin" ? (
            <Loader2 className="h-3 w-3 animate-spin text-purple-300" />
          ) : (
            <span>🛡️ Fleet Admin</span>
          )}
        </button>
      </div>
    </div>
  );
}
