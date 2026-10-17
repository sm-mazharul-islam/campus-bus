"use client";

import React from "react";
import { Compass, LogOut } from "lucide-react";
import ThemeToggle from "@/components/theme/theme-toggle";

interface DriverHeaderProps {
  user: {
    name: string;
    studentId?: string | null;
    busNumber?: string | null;
  };
  onLogout: () => Promise<void>;
}

export default function DriverHeader({ user, onLogout }: DriverHeaderProps) {
  return (
    <header className="glass-panel border-b border-[#D4AF37]/15 px-6 py-4 sticky top-0 z-50 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="bg-[#003087] p-2 rounded-xl border border-[#D4AF37]/30 shadow-lg animate-pulse-glow">
          <Compass className="h-6 w-6 text-[#D4AF37] animate-spin-slow" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
            CampusBus{" "}
            <span className="text-xs text-amber-500 px-2 py-0.5 bg-amber-500/10 rounded border border-amber-500/20 font-bold">
              Driver Console
            </span>
          </h1>
          <p className="text-[10px] text-slate-400">Bangladesh University Transit Telemetry</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggle />
        <div className="hidden md:flex flex-col text-right">
          <span className="text-sm font-semibold text-white">{user.name}</span>
          <span className="text-[10px] text-[#D4AF37]">
            Driver ID: {user.studentId || "D-AUTH"} • {user.busNumber || "Assigned Fleet"}
          </span>
        </div>
        <button
          onClick={onLogout}
          className="p-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 transition-all duration-300"
          title="Log out"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
