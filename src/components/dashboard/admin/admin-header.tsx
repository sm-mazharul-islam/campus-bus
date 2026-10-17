"use client";

import React from "react";
import { Compass, Bus, CheckCircle, AlertTriangle, LogOut } from "lucide-react";
import ThemeToggle from "@/components/theme/theme-toggle";

interface AdminHeaderProps {
  user: { name: string; studentId?: string | null; department?: string | null };
  onLogout: () => void;
  totalBuses: number;
  activeBusesCount: number;
  maintenanceCount: number;
  totalStopsCount: number;
}

export default function AdminHeader({
  user,
  onLogout,
  totalBuses,
  activeBusesCount,
  maintenanceCount,
  totalStopsCount,
}: AdminHeaderProps) {
  return (
    <>
      <header className="glass-panel border-b border-[#D4AF37]/15 px-6 py-4 sticky top-0 z-50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-[#003087] p-2 rounded-xl border border-[#D4AF37]/30 shadow-lg animate-pulse-glow">
            <Compass className="h-6 w-6 text-[#D4AF37] animate-spin-slow" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
              CampusBus <span className="text-xs text-[#D4AF37] px-2 py-0.5 bg-[#D4AF37]/10 rounded border border-[#D4AF37]/20">Administrator</span>
            </h1>
            <p className="text-[10px] text-slate-400">Bangladesh University</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <div className="hidden md:flex flex-col text-right">
            <span className="text-sm font-semibold text-white">{user.name}</span>
            <span className="text-[10px] text-[#D4AF37]">Campus Transport Admin</span>
          </div>
          <button
            onClick={onLogout}
            className="p-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 transition-all duration-300 cursor-pointer"
            title="Log out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Statistics Overview Widget Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-panel p-5 rounded-2xl border border-white/5 flex items-center gap-4 relative overflow-hidden">
          <div className="p-3 bg-[#003087] border border-[#D4AF37]/30 rounded-xl">
            <Bus className="h-6 w-6 text-[#D4AF37]" />
          </div>
          <div>
            <span className="text-slate-400 text-xs block mb-0.5">Total Transit Fleet</span>
            <span className="text-2xl font-extrabold text-white">{totalBuses} Buses</span>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-white/5 flex items-center gap-4 relative overflow-hidden">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
            <CheckCircle className="h-6 w-6 text-emerald-400" />
          </div>
          <div>
            <span className="text-slate-400 text-xs block mb-0.5">Active Fleet</span>
            <span className="text-2xl font-extrabold text-white">{activeBusesCount} Operating</span>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-white/5 flex items-center gap-4 relative overflow-hidden">
          <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
            <AlertTriangle className="h-6 w-6 text-amber-400" />
          </div>
          <div>
            <span className="text-slate-400 text-xs block mb-0.5">Maintenance Fleet</span>
            <span className="text-2xl font-extrabold text-white">{maintenanceCount} Buses</span>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-white/5 flex items-center gap-4 relative overflow-hidden">
          <div className="p-3 bg-sky-500/10 border border-sky-500/20 rounded-xl text-sky-400">
            <Compass className="h-6 w-6" />
          </div>
          <div>
            <span className="text-slate-400 text-xs block mb-0.5">Total Active Stop Nodes</span>
            <span className="text-2xl font-extrabold text-white">{totalStopsCount} Stops</span>
          </div>
        </div>
      </div>
    </>
  );
}
